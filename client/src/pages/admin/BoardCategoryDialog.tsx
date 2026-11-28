import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import type { BoardRow } from "@/lib/posts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/**
 * 게시판 카테고리(분류 태그) 관리 모달: 추가 · 이름 수정 · 삭제.
 * 이름을 바꾸면 그 분류의 글도 새 이름으로, 지우면 그 분류의 글은 "분류 없음"이 됩니다(서버에서 처리).
 * 근거: 2026-11-28 사역갤러리 어드민 피드백 (새 글 작성의 분류 옆 톱니바퀴)
 */
type Item = { key: number; original: string | null; name: string };

export default function BoardCategoryDialog({
  board,
  open,
  onOpenChange,
  postCounts,
  onSaved,
}: {
  board: BoardRow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 분류별 글 수 (삭제 안내에 사용) */
  postCounts: Record<string, number>;
  /** 저장 후: 바뀐 이름 목록(이전→새)과 지운 분류 */
  onSaved: (result: { renames: Record<string, string>; removed: string[] }) => void;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    if (!open) return;
    setItems((board.categories ?? []).map((name, i) => ({ key: i, original: name, name })));
    setNewName("");
  }, [open, board.categories]);

  const save = useMutation({
    mutationFn: (payload: { categories: string[]; renames: { from: string; to: string }[] }) =>
      api.patch(`/boards/${board.id}`, payload),
  });

  const add = () => {
    const name = newName.trim();
    if (!name) return;
    if (items.some((it) => it.name.trim() === name)) return toast.error("이미 있는 카테고리입니다");
    setItems([...items, { key: Date.now(), original: null, name }]);
    setNewName("");
  };

  const remove = (item: Item) => {
    const count = item.original ? postCounts[item.original] ?? 0 : 0;
    if (count > 0 && !confirm(`"${item.original}" 카테고리의 글 ${count}개는 "분류 없음"이 됩니다. 삭제할까요?`)) return;
    setItems(items.filter((it) => it.key !== item.key));
  };

  const submit = () => {
    const names = items.map((it) => it.name.trim());
    if (names.some((n) => !n)) return toast.error("빈 카테고리 이름이 있습니다");
    if (new Set(names).size !== names.length) return toast.error("같은 이름의 카테고리가 있습니다");
    const renames = items
      .filter((it) => it.original && it.original !== it.name.trim())
      .map((it) => ({ from: it.original!, to: it.name.trim() }));
    const kept = new Set(items.map((it) => it.original).filter(Boolean));
    const removed = (board.categories ?? []).filter((c) => !kept.has(c));
    save.mutate(
      { categories: names, renames },
      {
        onSuccess: () => {
          toast.success("카테고리를 저장했습니다");
          onSaved({ renames: Object.fromEntries(renames.map((r) => [r.from, r.to])), removed });
          onOpenChange(false);
        },
        onError: (e: any) => toast.error(e?.message ?? "저장하지 못했습니다"),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>카테고리 관리</DialogTitle>
          <DialogDescription>홈페이지 {board.name} 필터 탭에 이 순서대로 보입니다.</DialogDescription>
        </DialogHeader>

        <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
          {items.length === 0 && <p className="text-sm text-muted-foreground">카테고리가 없습니다.</p>}
          {items.map((item) => (
            <div key={item.key} className="flex items-center gap-2">
              <Input
                value={item.name}
                aria-label="카테고리 이름"
                onChange={(e) => setItems(items.map((it) => (it.key === item.key ? { ...it, name: e.target.value } : it)))}
              />
              <span className="w-12 shrink-0 text-right text-xs text-muted-foreground">
                {item.original ? `글 ${postCounts[item.original] ?? 0}` : "새로"}
              </span>
              <Button type="button" variant="ghost" size="icon" className="shrink-0 text-red-600" aria-label={`${item.name} 삭제`} onClick={() => remove(item)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        <form
          className="flex gap-2 pt-2 border-t"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <Input placeholder="새 카테고리 이름" value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={50} />
          <Button type="submit" variant="outline" className="shrink-0">
            <Plus className="h-4 w-4 mr-1" /> 추가
          </Button>
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>취소</Button>
          <Button disabled={save.isPending} onClick={submit}>{save.isPending ? "저장 중…" : "저장"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
