import { Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { nanoid } from "nanoid";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { AdminGuard } from "../auth/guards/admin.guard";
import { StorageService } from "../storage/storage.service";
import type { User } from "../users/entities/user.entity";
import { BoardsService, type PostInput } from "./boards.service";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

@Controller()
export class BoardsController {
  constructor(
    @Inject(BoardsService) private readonly service: BoardsService,
    @Inject(StorageService) private readonly storage: StorageService,
  ) {}

  // ── 공개 ───────────────────────────────────────────
  @Get("boards") listBoards() { return this.service.listBoards(); }

  /** 공개 목록: 발행된 글만 */
  @Get("posts") listPublished(@Query("board") board: string) {
    return this.service.listPosts(board, true);
  }

  @Get("posts/:id") getPublished(@Param("id", ParseIntPipe) id: number) {
    return this.service.getPost(id, true);
  }

  // ── 관리자 ─────────────────────────────────────────
  @Get("admin/posts") @UseGuards(AdminGuard)
  listAll(@Query("board") board: string) { return this.service.listPosts(board, false); }

  @Get("admin/posts/:id") @UseGuards(AdminGuard)
  getAny(@Param("id", ParseIntPipe) id: number) { return this.service.getPost(id, false); }

  @Patch("boards/:id") @UseGuards(AdminGuard)
  updateBoard(@Param("id", ParseIntPipe) id: number, @Body() body: { name?: string; categories?: string[]; renames?: { from: string; to: string }[] }) {
    return this.service.updateBoard(id, body);
  }

  @Post("posts") @UseGuards(AdminGuard)
  create(@Body() body: PostInput, @CurrentUser() user: User) { return this.service.createPost(body, user?.id ?? null); }

  @Patch("posts/:id") @UseGuards(AdminGuard)
  update(@Param("id", ParseIntPipe) id: number, @Body() body: PostInput) { return this.service.updatePost(id, body); }

  @Delete("posts/:id") @UseGuards(AdminGuard)
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.service.removePost(id);
    return { success: true };
  }

  /** 이미지 업로드 (base64). 돌려준 url을 글의 images / 블록에 넣습니다. */
  @Post("posts/upload-image") @UseGuards(AdminGuard)
  async upload(@Body() body: { fileData?: string; mimeType?: string }, @CurrentUser() user: User) {
    if (!body.fileData || !body.mimeType || !IMAGE_TYPES.includes(body.mimeType)) {
      return { success: false, message: "jpg, png, webp, gif 이미지만 올릴 수 있습니다" };
    }
    const buffer = Buffer.from(body.fileData, "base64");
    if (buffer.length > MAX_UPLOAD_BYTES) return { success: false, message: "15MB 이하 이미지만 올릴 수 있습니다" };
    const ext = body.mimeType.split("/")[1] === "jpeg" ? "jpg" : body.mimeType.split("/")[1];
    const { url } = await this.storage.put(`posts/${user.id}/${nanoid()}.${ext}`, buffer, body.mimeType);
    return { success: true, url };
  }
}
