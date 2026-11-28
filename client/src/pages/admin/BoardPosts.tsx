import { useEffect, useRef, useState } from "react";
import { useParams } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ImagePlus,
  Plus,
  Settings,
  Quote,
  Trash2,
  Type,
  Youtube,
} from "lucide-react";
import { api } from "@/lib/api";
import type { BoardRow, PostBlock, PostRow } from "@/lib/posts";
import { uploadPostImages } from "@/lib/imageUpload";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import BoardCategoryDialog from "./BoardCategoryDialog";

/**
 * 게시판 관리 (교회소식 = 보드형, 사역갤러리 = 블록형)
 * 근거: 2차 결정 Q11, 3차 결정 5-7 · 피드백 체크리스트 ④ 교회소식 실제 이미지, ⑤ 사역갤러리 업로드
 * 2026-11-28 사역갤러리 어드민 피드백: 하단 버튼(임시저장 좌 / 취소·저장 우), 공개 상태 드롭다운 삭제,
 * 목록은 카테고리 드롭다운 필터, 글 작성의 카테고리 옆 톱니바퀴 → 카테고리 관리 모달
 */

type Draft = {
  id: number | null;
  category: string;
  title: string;
  summary: string;
  thumbnailUrl: string;
  images: string[];
  blocks: PostBlock[];
  postDate: string;
  status: "published" | "draft";
};

const today = () => new Date().toISOString().slice(0, 10);
const emptyDraft = (category = ""): Draft => ({
  id: null,
  category,
  title: "",
  summary: "",
  thumbnailUrl: "",
  images: [],
  blocks: [],
  postDate: today(),
  status: "draft",
});

const move = <T,>(list: T[], from: number, to: number) => {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

// ── 이미지 여러 장 편집 ─────────────────────────────────────────────
function ImageListEditor({
  images,
  onChange,
  emptyText,
  single = false,
}: {
  images: string[];
  onChange: (images: string[]) => void;
  emptyText: string;
  /** 대표 이미지처럼 1장만 받을 때 */
  single?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls = await uploadPostImages(files);
      onChange(single ? urls.slice(-1) : [...images, ...urls]);
    } catch (e: any) {
      toast.error(e?.message ?? "이미지를 올리지 못했습니다");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      {images.length === 0 ? (
        <p className="text-xs text-muted-foreground">{emptyText}</p>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
          {images.map((url, i) => (
            <div key={url + i} className="relative group rounded-md overflow-hidden border bg-muted">
              <img src={url} alt="" className="w-full aspect-square object-cover" />
              <span className="absolute top-1 left-1 text-[10px] bg-black/60 text-white px-1.5 rounded">{i + 1}</span>
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 p-1">
                <button type="button" aria-label="앞으로" className="text-white disabled:opacity-30" disabled={i === 0} onClick={() => onChange(move(images, i, i - 1))}>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button type="button" aria-label="삭제" className="text-white" onClick={() => onChange(images.filter((_, j) => j !== i))}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button type="button" aria-label="뒤로" className="text-white disabled:opacity-30" disabled={i === images.length - 1} onClick={() => onChange(move(images, i, i + 1))}>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/*" multiple={!single} className="hidden" onChange={(e) => handleFiles(e.target.files)} />
      <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
        <ImagePlus className="h-4 w-4 mr-1.5" />
        {uploading ? "올리는 중…" : single ? (images.length ? "이미지 바꾸기" : "이미지 올리기") : "이미지 추가 (여러 장 선택 가능)"}
      </Button>
    </div>
  );
}

// ── 블록 편집 (사역갤러리) ─────────────────────────────────────────
const BLOCK_LABEL: Record<PostBlock["type"], string> = {
  text: "소제목 + 내용",
  images: "이미지",
  youtube: "유튜브 영상",
  quote: "인용·말씀",
};

function BlockEditor({ blocks, onChange }: { blocks: PostBlock[]; onChange: (blocks: PostBlock[]) => void }) {
  const update = (i: number, block: PostBlock) => onChange(blocks.map((b, j) => (j === i ? block : b)));
  const add = (block: PostBlock) => onChange([...blocks, block]);

  return (
    <div className="space-y-3">
      {blocks.length === 0 && (
        <p className="text-xs text-muted-foreground">아래 버튼으로 블록을 추가하세요. 블록은 원하는 만큼 반복해서 쓸 수 있습니다.</p>
      )}
      {blocks.map((block, i) => (
        <div key={i} className="rounded-lg border bg-muted/30 p-3 space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">{i + 1}. {BLOCK_LABEL[block.type]}</Badge>
            <div className="ml-auto flex items-center gap-1">
              <Button type="button" variant="ghost" size="icon" className="h-7 w-7" aria-label="위로" disabled={i === 0} onClick={() => onChange(move(blocks, i, i - 1))}>
                <ArrowUp className="h-3.5 w-3.5" />
              </Button>
              <Button type="button" variant="ghost" size="icon" className="h-7 w-7" aria-label="아래로" disabled={i === blocks.length - 1} onClick={() => onChange(move(blocks, i, i + 1))}>
                <ArrowDown className="h-3.5 w-3.5" />
              </Button>
              <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-red-600" aria-label="블록 삭제" onClick={() => onChange(blocks.filter((_, j) => j !== i))}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
          {block.type === "text" && (
            <>
              <Input placeholder="소제목 (선택)" value={block.heading ?? ""} onChange={(e) => update(i, { ...block, heading: e.target.value })} />
              <Textarea rows={4} placeholder="내용" value={block.body} onChange={(e) => update(i, { ...block, body: e.target.value })} />
            </>
          )}
          {block.type === "images" && (
            <ImageListEditor
              images={block.urls}
              onChange={(urls) => update(i, { ...block, urls })}
              emptyText="1장이면 크게, 여러 장이면 슬라이드로 보입니다."
            />
          )}
          {block.type === "youtube" && (
            <Input placeholder="https://youtu.be/..." value={block.url} onChange={(e) => update(i, { ...block, url: e.target.value })} />
          )}
          {block.type === "quote" && (
            <>
              <Textarea rows={2} placeholder="인용·말씀 내용" value={block.text} onChange={(e) => update(i, { ...block, text: e.target.value })} />
              <Input placeholder="출처 (선택, 예: 영신교회 교우 일동 / 요 3:16)" value={block.source ?? ""} onChange={(e) => update(i, { ...block, source: e.target.value })} />
            </>
          )}
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => add({ type: "text", heading: "", body: "" })}>
          <Type className="h-4 w-4 mr-1.5" /> 소제목 + 내용
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => add({ type: "images", urls: [] })}>
          <ImagePlus className="h-4 w-4 mr-1.5" /> 이미지
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => add({ type: "youtube", url: "" })}>
          <Youtube className="h-4 w-4 mr-1.5" /> 유튜브
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => add({ type: "quote", text: "", source: "" })}>
          <Quote className="h-4 w-4 mr-1.5" /> 인용·말씀
        </Button>
      </div>
    </div>
  );
}

// ── 글 편집 ────────────────────────────────────────────────────────
function PostEditor({
  board,
  draft,
  setDraft,
  onCancel,
  onSaved,
  postCounts,
  onCategoriesSaved,
}: {
  board: BoardRow;
  draft: Draft;
  setDraft: (d: Draft) => void;
  onCancel: () => void;
  onSaved: () => void;
  postCounts: Record<string, number>;
  onCategoriesSaved: () => void;
}) {
  const isGallery = board.type === "gallery";
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft({ ...draft, [k]: v });
  const [categoryOpen, setCategoryOpen] = useState(false);

  // 저장 = 발행(홈페이지에 보임), 임시저장 = 홈페이지에 안 보임
  const save = useMutation({
    mutationFn: (status: Draft["status"]) => {
      const payload = {
        boardKey: board.key,
        category: draft.category || null,
        title: draft.title,
        summary: draft.summary || null,
        thumbnailUrl: isGallery ? draft.thumbnailUrl || null : null,
        images: isGallery ? [] : draft.images,
        blocks: isGallery ? draft.blocks : null,
        postDate: draft.postDate,
        status,
      };
      return draft.id ? api.patch(`/posts/${draft.id}`, payload) : api.post("/posts", payload);
    },
    onSuccess: (_, status) => {
      toast.success(status === "published" ? "저장했습니다. 홈페이지에 보입니다." : "임시저장했습니다. 홈페이지에는 보이지 않습니다.");
      onSaved();
    },
    onError: (e: any) => toast.error(e?.message ?? "저장하지 못했습니다"),
  });

  const validate = (status: Draft["status"]) => {
    if (!draft.title.trim()) return "제목을 입력해 주세요";
    if (status === "published" && !isGallery && draft.images.length === 0) return "이미지를 1장 이상 올려 주세요";
    return null;
  };
  const submit = (status: Draft["status"]) => {
    const err = validate(status);
    if (err) return toast.error(err);
    save.mutate(status);
  };

  return (
    <Card>
      <CardContent className="pt-6 space-y-5">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">{draft.id ? "글 수정" : "새 글"}</h2>
          {draft.id && (
            <Badge variant={draft.status === "published" ? "default" : "secondary"} className="text-xs">
              {draft.status === "published" ? "발행 중" : "임시저장 글"}
            </Badge>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Label>제목 *</Label>
            <Input className="mt-1" value={draft.title} onChange={(e) => set("title", e.target.value)} />
          </div>
          <div>
            <Label>날짜</Label>
            <Input className="mt-1" type="date" value={draft.postDate} onChange={(e) => set("postDate", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="post-category">카테고리</Label>
            <div className="mt-1 flex gap-1.5">
              <select
                id="post-category"
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={draft.category}
                onChange={(e) => set("category", e.target.value)}
              >
                <option value="">선택 안 함</option>
                {(board.categories ?? []).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button type="button" variant="outline" size="icon" className="h-9 w-9 shrink-0" aria-label="카테고리 관리" onClick={() => setCategoryOpen(true)}>
                    <Settings className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>카테고리 관리</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>
        <BoardCategoryDialog
          board={board}
          open={categoryOpen}
          onOpenChange={setCategoryOpen}
          postCounts={postCounts}
          onSaved={({ renames, removed }) => {
            // 작성 중인 글의 카테고리도 따라가게
            if (renames[draft.category]) set("category", renames[draft.category]);
            else if (removed.includes(draft.category)) set("category", "");
            onCategoriesSaved();
          }}
        />

        {isGallery ? (
          <>
            <div>
              <Label>대표 이미지 (목록 카드·상세 맨 위)</Label>
              <div className="mt-1">
                <ImageListEditor
                  images={draft.thumbnailUrl ? [draft.thumbnailUrl] : []}
                  onChange={(urls) => set("thumbnailUrl", urls[urls.length - 1] ?? "")}
                  emptyText="대표 이미지를 1장 올려 주세요."
                  single
                />
              </div>
            </div>
            <div>
              <Label>요약 (목록 카드 설명 · 상세 첫 문단)</Label>
              <Textarea className="mt-1" rows={3} value={draft.summary} onChange={(e) => set("summary", e.target.value)} />
            </div>
            <div>
              <Label>본문 블록</Label>
              <div className="mt-2">
                <BlockEditor blocks={draft.blocks} onChange={(blocks) => set("blocks", blocks)} />
              </div>
            </div>
          </>
        ) : (
          <>
            <div>
              <Label>이미지 (주보·포스터) *</Label>
              <p className="text-xs text-muted-foreground mb-2">첫 번째 이미지가 목록 썸네일이 됩니다. 여러 장은 상세에서 세로로 이어집니다.</p>
              <ImageListEditor images={draft.images} onChange={(images) => set("images", images)} emptyText="아직 이미지가 없습니다." />
            </div>
            <div>
              <Label>설명 (검색용, 선택)</Label>
              <Input className="mt-1" value={draft.summary} onChange={(e) => set("summary", e.target.value)} />
            </div>
          </>
        )}

        <div className="flex items-center gap-2 pt-4 border-t">
          <Button variant="outline" disabled={save.isPending} onClick={() => submit("draft")} title="홈페이지에 보이지 않게 저장합니다">
            {save.isPending && save.variables === "draft" ? "저장 중…" : "임시저장"}
          </Button>
          <div className="ml-auto flex gap-2">
            <Button variant="outline" onClick={onCancel}>취소</Button>
            <Button disabled={save.isPending} onClick={() => submit("published")} title="홈페이지에 보이게 저장합니다">
              {save.isPending && save.variables === "published" ? "저장 중…" : "저장"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── 페이지 ─────────────────────────────────────────────────────────
export default function AdminBoardPosts() {
  const { key = "notice" } = useParams<{ key: string }>();
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [filter, setFilter] = useState("");

  useEffect(() => { setDraft(null); setFilter(""); }, [key]);

  const { data: boards = [] } = useQuery({
    queryKey: ["boards"],
    queryFn: () => api.get<BoardRow[]>("/boards"),
  });
  const board = boards.find((b) => b.key === key);

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["posts", "admin", key],
    queryFn: () => api.get<PostRow[]>(`/admin/posts?board=${key}`),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["posts"] });
    qc.invalidateQueries({ queryKey: ["boards"] });
  };

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/posts/${id}`),
    onSuccess: () => { invalidate(); toast.success("삭제되었습니다"); },
    onError: () => toast.error("삭제하지 못했습니다"),
  });
  const postCounts = posts.reduce<Record<string, number>>((acc, p) => {
    if (p.category) acc[p.category] = (acc[p.category] ?? 0) + 1;
    return acc;
  }, {});
  const visiblePosts =
    filter === "" ? posts : filter === "__none__" ? posts.filter((p) => !p.category) : posts.filter((p) => p.category === filter);

  if (!board) {
    return <div className="text-muted-foreground">게시판을 불러오는 중입니다…</div>;
  }

  const openEdit = (p: PostRow) =>
    setDraft({
      id: p.id,
      category: p.category ?? "",
      title: p.title,
      summary: p.summary ?? "",
      thumbnailUrl: board.type === "gallery" ? p.thumbnailUrl ?? "" : "",
      images: p.images ?? [],
      blocks: p.blocks ?? [],
      postDate: p.postDate,
      status: p.status,
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{board.name}</h1>
          <p className="text-muted-foreground mt-1">
            {board.type === "gallery"
              ? "사역 소식을 블록(소제목·내용·이미지·영상·인용)으로 작성합니다."
              : "주보·포스터 이미지를 올립니다. 이미지를 누르면 홈페이지에서 새 창으로 크게 볼 수 있습니다."}
          </p>
        </div>
        {!draft && (
          <Button onClick={() => setDraft(emptyDraft(board.categories?.[0] ?? ""))}>
            <Plus className="h-4 w-4 mr-1.5" /> 새 글
          </Button>
        )}
      </div>

      {posts.filter((p) => p.status === "published").length === 0 && !draft && (
        <Card className="border-amber-300 bg-amber-50">
          <CardContent className="py-3 text-sm text-amber-900">
            발행된 글이 없어서 홈페이지에는 지금 샘플 글이 보입니다. 첫 글을 발행하면 샘플 대신 이 게시판 글만 보입니다.
          </CardContent>
        </Card>
      )}

      {draft ? (
        <PostEditor
          board={board}
          draft={draft}
          setDraft={setDraft}
          onCancel={() => setDraft(null)}
          onSaved={() => { invalidate(); setDraft(null); }}
          postCounts={postCounts}
          onCategoriesSaved={invalidate}
        />
      ) : (
        <>
          <div className="flex items-center gap-2">
            <Label htmlFor="post-filter" className="text-sm text-muted-foreground shrink-0">카테고리</Label>
            <select
              id="post-filter"
              className="h-9 min-w-[160px] rounded-md border border-input bg-background px-3 text-sm"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">전체 ({posts.length})</option>
              {(board.categories ?? []).map((c) => (
                <option key={c} value={c}>{c} ({postCounts[c] ?? 0})</option>
              ))}
              {posts.some((p) => !p.category) && (
                <option value="__none__">분류 없음 ({posts.filter((p) => !p.category).length})</option>
              )}
            </select>
          </div>

          {isLoading ? (
            <div className="space-y-2">{[1, 2, 3].map((i) => <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />)}</div>
          ) : visiblePosts.length === 0 ? (
            <Card>
              <CardContent className="py-14 text-center text-muted-foreground">
                {posts.length === 0 ? "아직 글이 없습니다." : "이 카테고리에는 글이 없습니다."}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {visiblePosts.map((p) => (
                <Card key={p.id}>
                  <CardContent className="py-3 px-4 flex items-center gap-4">
                    {p.thumbnailUrl ? (
                      <img src={p.thumbnailUrl} alt="" className="w-16 h-16 rounded object-cover bg-muted shrink-0" />
                    ) : (
                      <div className="w-16 h-16 rounded bg-muted shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {p.category && <Badge variant="outline" className="text-xs">{p.category}</Badge>}
                        <Badge variant={p.status === "published" ? "default" : "secondary"} className="text-xs">
                          {p.status === "published" ? "발행" : "임시저장"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{p.postDate}</span>
                      </div>
                      <p className="font-medium truncate mt-1">{p.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {board.type === "gallery" ? `블록 ${p.blocks.length}개` : `이미지 ${p.images.length}장`}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button variant="outline" size="sm" onClick={() => openEdit(p)}>수정</Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600"
                        onClick={() => { if (confirm(`"${p.title}" 글을 삭제할까요? 되돌릴 수 없습니다.`)) remove.mutate(p.id); }}
                      >
                        삭제
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
