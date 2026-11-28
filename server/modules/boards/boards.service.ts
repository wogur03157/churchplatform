import { BadRequestException, Inject, Injectable, NotFoundException, OnModuleInit } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { Board } from "./entities/board.entity";
import { Post, type PostBlock } from "./entities/post.entity";
import { PostMedia } from "./entities/post-media.entity";

/** 기본 게시판. 없으면 서버 시작 때 만듭니다(이름·분류는 어드민에서 바꿀 수 있음). */
const DEFAULT_BOARDS: Array<Pick<Board, "key" | "name" | "type" | "categories" | "displayOrder">> = [
  { key: "notice", name: "교회소식", type: "notice", categories: ["주보", "포스터"], displayOrder: 10 },
  {
    key: "gallery",
    name: "사역갤러리",
    type: "gallery",
    categories: ["사랑나눔", "다음세대", "주민사랑", "교육/양육", "문화/양육", "선교", "찬양"],
    displayOrder: 20,
  },
];

export type PostInput = {
  boardKey?: string;
  category?: string | null;
  title?: string;
  summary?: string | null;
  thumbnailUrl?: string | null;
  blocks?: PostBlock[] | null;
  images?: string[];
  postDate?: string;
  status?: "published" | "draft";
};

const MAX_BLOCKS = 60;

function cleanBlocks(blocks: unknown): PostBlock[] | null {
  if (!Array.isArray(blocks)) return null;
  const out: PostBlock[] = [];
  for (const raw of blocks.slice(0, MAX_BLOCKS)) {
    const b = raw as Record<string, unknown>;
    const str = (v: unknown, max = 20000) => String(v ?? "").slice(0, max);
    if (b?.type === "text" && (b.body || b.heading)) {
      out.push({ type: "text", heading: str(b.heading, 200) || undefined, body: str(b.body) });
    } else if (b?.type === "images" && Array.isArray(b.urls) && b.urls.length) {
      out.push({ type: "images", urls: b.urls.slice(0, 30).map((u) => str(u, 1024)).filter(Boolean) });
    } else if (b?.type === "youtube" && b.url) {
      out.push({ type: "youtube", url: str(b.url, 500) });
    } else if (b?.type === "quote" && b.text) {
      out.push({ type: "quote", text: str(b.text, 2000), source: str(b.source, 200) || undefined });
    }
  }
  return out;
}

@Injectable()
export class BoardsService implements OnModuleInit {
  constructor(
    @InjectRepository(Board) private readonly boardRepo: Repository<Board>,
    @InjectRepository(Post) private readonly postRepo: Repository<Post>,
    @InjectRepository(PostMedia) private readonly mediaRepo: Repository<PostMedia>,
    @Inject(DataSource) private readonly dataSource: DataSource,
  ) {}

  async onModuleInit() {
    for (const seed of DEFAULT_BOARDS) {
      if (!(await this.boardRepo.findOne({ where: { key: seed.key } }))) {
        await this.boardRepo.save(this.boardRepo.create({ ...seed, status: "active", churchId: null }));
      }
    }
  }

  listBoards() {
    return this.boardRepo.find({ order: { displayOrder: "ASC", id: "ASC" } });
  }

  async getBoard(key: string) {
    const board = await this.boardRepo.findOne({ where: { key } });
    if (!board) throw new NotFoundException("게시판을 찾을 수 없습니다");
    return board;
  }

  /**
   * 게시판 이름·분류 수정. 분류 이름을 바꾸면(renames) 그 분류의 글도 새 이름으로,
   * 분류를 지우면 그 분류의 글은 "분류 없음"이 됩니다. (2026-11-28 사역갤러리 어드민 피드백: 카테고리 관리 모달)
   */
  async updateBoard(id: number, data: { name?: string; categories?: string[]; renames?: { from: string; to: string }[] }) {
    const board = await this.boardRepo.findOne({ where: { id } });
    if (!board) throw new NotFoundException("게시판을 찾을 수 없습니다");
    if (data.name !== undefined && String(data.name).trim()) board.name = String(data.name).trim();
    if (!Array.isArray(data.categories)) return this.boardRepo.save(board);

    const before = board.categories ?? [];
    const next = Array.from(new Set(data.categories.map((c) => String(c).trim()).filter(Boolean))).slice(0, 30);
    const renames = (Array.isArray(data.renames) ? data.renames : [])
      .map((r) => ({ from: String(r?.from ?? "").trim(), to: String(r?.to ?? "").trim() }))
      .filter((r) => r.from && r.to && r.from !== r.to && before.includes(r.from) && next.includes(r.to));
    const renamedFrom = new Set(renames.map((r) => r.from));
    const removed = before.filter((c) => !next.includes(c) && !renamedFrom.has(c));

    board.categories = next;
    return this.dataSource.transaction(async (em) => {
      for (const r of renames) await em.update(Post, { boardId: board.id, category: r.from }, { category: r.to });
      for (const c of removed) await em.update(Post, { boardId: board.id, category: c }, { category: null });
      return em.save(board);
    });
  }

  async listPosts(boardKey: string, publishedOnly: boolean) {
    const board = await this.getBoard(boardKey);
    const rows = await this.postRepo.find({
      where: { boardId: board.id, ...(publishedOnly ? { status: "published" as const } : {}) },
      relations: { media: true },
      order: { postDate: "DESC", id: "DESC" },
    });
    return rows.map((p) => this.toDto(p, board));
  }

  async getPost(id: number, publishedOnly: boolean) {
    const post = await this.postRepo.findOne({ where: { id }, relations: { media: true, board: true } });
    if (!post || (publishedOnly && post.status !== "published")) throw new NotFoundException("글을 찾을 수 없습니다");
    return this.toDto(post, post.board);
  }

  async createPost(input: PostInput, userId: number | null) {
    const board = await this.getBoard(String(input.boardKey ?? ""));
    const title = String(input.title ?? "").trim();
    if (!title) throw new BadRequestException("제목을 입력해 주세요");
    return this.dataSource.transaction(async (em) => {
      const post = await em.save(
        em.create(Post, {
          boardId: board.id,
          category: input.category || null,
          title: title.slice(0, 200),
          summary: input.summary ?? null,
          thumbnailUrl: input.thumbnailUrl || null,
          blocks: board.type === "gallery" ? cleanBlocks(input.blocks) ?? [] : null,
          postDate: input.postDate || new Date().toISOString().slice(0, 10),
          status: input.status === "published" ? "published" : "draft",
          createdBy: userId,
        }),
      );
      await this.replaceImages(em, post.id, input.images);
      return { id: post.id };
    });
  }

  async updatePost(id: number, input: PostInput) {
    const post = await this.postRepo.findOne({ where: { id }, relations: { board: true } });
    if (!post) throw new NotFoundException("글을 찾을 수 없습니다");
    return this.dataSource.transaction(async (em) => {
      if (input.title !== undefined) {
        const title = String(input.title).trim();
        if (!title) throw new BadRequestException("제목을 입력해 주세요");
        post.title = title.slice(0, 200);
      }
      if (input.category !== undefined) post.category = input.category || null;
      if (input.summary !== undefined) post.summary = input.summary;
      if (input.thumbnailUrl !== undefined) post.thumbnailUrl = input.thumbnailUrl || null;
      if (input.blocks !== undefined && post.board.type === "gallery") post.blocks = cleanBlocks(input.blocks) ?? [];
      if (input.postDate) post.postDate = input.postDate;
      if (input.status) post.status = input.status === "published" ? "published" : "draft";
      await em.update(Post, post.id, {
        title: post.title,
        category: post.category,
        summary: post.summary,
        thumbnailUrl: post.thumbnailUrl,
        blocks: post.blocks as any,
        postDate: post.postDate,
        status: post.status,
      });
      if (input.images !== undefined) await this.replaceImages(em, post.id, input.images);
      return { success: true };
    });
  }

  async removePost(id: number) {
    await this.postRepo.delete(id);
  }

  private async replaceImages(em: import("typeorm").EntityManager, postId: number, images?: string[]) {
    if (!Array.isArray(images)) return;
    await em.delete(PostMedia, { postId });
    const rows = images
      .map((u) => String(u ?? "").slice(0, 1024))
      .filter(Boolean)
      .slice(0, 50)
      .map((url, i) => em.create(PostMedia, { postId, url, sortOrder: i, altText: null }));
    if (rows.length) await em.save(PostMedia, rows);
  }

  private toDto(p: Post, board: Board) {
    const images = [...(p.media ?? [])].sort((a, b) => a.sortOrder - b.sortOrder).map((m) => m.url);
    return {
      id: p.id,
      boardKey: board.key,
      boardType: board.type,
      category: p.category,
      title: p.title,
      summary: p.summary,
      thumbnailUrl: p.thumbnailUrl ?? images[0] ?? null,
      images,
      blocks: p.blocks ?? [],
      postDate: p.postDate,
      status: p.status,
      updatedAt: p.updatedAt,
    };
  }
}
