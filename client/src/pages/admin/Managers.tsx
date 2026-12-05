import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Copy, Crown, Link2, Trash2, UserPlus } from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * 교회 관리자 메뉴: 초대 링크를 만들어 카톡으로 전달 → 받은 사람이 Google 로그인 후 수락하면 자동으로 편집자.
 * 소유자 1명(초대·내보내기·소유자 넘기기) + 편집자(내용 수정). 근거: 2차 결정 Q8, 3차 결정 5-5
 */

type AdminRow = {
  id: number;
  userId: number;
  role: "owner" | "editor";
  name: string | null;
  email: string | null;
  createdAt: string;
  lastSignedIn: string | null;
};
type InviteRow = { id: number; email: string; expiresAt: string; createdAt: string; invitePath: string };
type Overview = {
  churchId: number;
  myRole: "owner" | "editor";
  myUserId: number;
  admins: AdminRow[];
  invites: InviteRow[];
};

const ROLE_LABEL = { owner: "소유자", editor: "편집자" } as const;
const fullUrl = (path: string) => `${window.location.origin}${path}`;
const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("ko-KR") : "-");

async function copyLink(path: string) {
  try {
    await navigator.clipboard.writeText(fullUrl(path));
    toast.success("초대 링크를 복사했습니다. 카톡으로 보내 주세요.");
  } catch {
    toast.error("복사하지 못했습니다. 링크를 길게 눌러 직접 복사해 주세요.");
  }
}

export default function AdminManagers() {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [lastInvite, setLastInvite] = useState<InviteRow | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["managers"],
    queryFn: () => api.get<Overview>("/managers"),
  });
  const invalidate = () => qc.invalidateQueries({ queryKey: ["managers"] });
  const onError = (e: any) => toast.error(e?.message ?? "오류가 발생했습니다");

  const invite = useMutation({
    mutationFn: () => api.post<InviteRow>("/managers/invites", { email }),
    onSuccess: (row) => {
      setLastInvite(row);
      setEmail("");
      invalidate();
      copyLink(row.invitePath);
    },
    onError,
  });
  const cancelInvite = useMutation({
    mutationFn: (id: number) => api.delete(`/managers/invites/${id}`),
    onSuccess: () => { invalidate(); toast.success("초대를 취소했습니다"); },
    onError,
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/managers/${id}`),
    onSuccess: () => { invalidate(); toast.success("관리자에서 내보냈습니다"); },
    onError,
  });
  const transfer = useMutation({
    mutationFn: (id: number) => api.post(`/managers/${id}/transfer-owner`),
    onSuccess: () => { invalidate(); toast.success("소유자를 넘겼습니다"); },
    onError,
  });

  if (isLoading) return <div className="text-muted-foreground">불러오는 중…</div>;
  if (error || !data) return <div className="text-destructive">관리자 정보를 불러오지 못했습니다.</div>;

  const isOwner = data.myRole === "owner";

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold">관리자 계정</h1>
        <p className="text-muted-foreground mt-1">
          관리자를 초대하고 권한을 관리합니다. 소유자는 1명이고, 나머지는 편집자(내용 수정)입니다.
        </p>
        <p className="text-sm mt-2">
          내 권한: <Badge variant={isOwner ? "default" : "secondary"}>{ROLE_LABEL[data.myRole]}</Badge>
        </p>
      </div>

      {isOwner && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center gap-2 font-semibold">
              <UserPlus className="h-4 w-4" /> 관리자 초대
            </div>
            <ol className="text-sm text-muted-foreground list-decimal pl-5 space-y-1">
              <li>초대할 분의 <b>Google 계정 이메일</b>을 넣고 "초대 링크 만들기"를 누릅니다(링크가 자동 복사됩니다).</li>
              <li>복사한 링크를 카톡으로 보냅니다. 링크는 7일 동안 쓸 수 있습니다.</li>
              <li>받은 분이 그 이메일의 Google 계정으로 로그인해 수락하면 바로 편집자가 됩니다.</li>
            </ol>
            <form
              className="flex flex-col sm:flex-row gap-2 sm:items-end"
              onSubmit={(e) => {
                e.preventDefault();
                invite.mutate();
              }}
            >
              <div className="flex-1">
                <Label htmlFor="invite-email">Google 계정 이메일</Label>
                <Input
                  id="invite-email"
                  type="email"
                  required
                  className="mt-1"
                  placeholder="example@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={invite.isPending}>
                <Link2 className="h-4 w-4 mr-1.5" />
                {invite.isPending ? "만드는 중…" : "초대 링크 만들기"}
              </Button>
            </form>
            {lastInvite && (
              <div className="rounded-md border bg-muted/40 p-3 space-y-2">
                <p className="text-sm">
                  <b>{lastInvite.email}</b> 초대 링크 (7일 유효)
                </p>
                <div className="flex gap-2">
                  <Input readOnly value={fullUrl(lastInvite.invitePath)} onFocus={(e) => e.target.select()} className="text-xs" />
                  <Button type="button" variant="outline" onClick={() => copyLink(lastInvite.invitePath)}>
                    <Copy className="h-4 w-4 mr-1" /> 복사
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="px-5 py-3 border-b font-semibold">관리자 {data.admins.length}명</div>
          <div className="divide-y">
            {data.admins.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <div className="flex-1 min-w-[200px]">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{a.name ?? "(이름 없음)"}</span>
                    <Badge variant={a.role === "owner" ? "default" : "secondary"} className="text-xs">
                      {a.role === "owner" && <Crown className="h-3 w-3 mr-1" />}
                      {ROLE_LABEL[a.role]}
                    </Badge>
                    {a.userId === data.myUserId && <span className="text-xs text-muted-foreground">(나)</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">{a.email} · 최근 로그인 {fmt(a.lastSignedIn)}</p>
                </div>
                {isOwner && a.role !== "owner" && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (confirm(`${a.name ?? a.email}님에게 소유자를 넘길까요? 나는 편집자가 됩니다.`)) transfer.mutate(a.id);
                      }}
                    >
                      소유자 넘기기
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600"
                      onClick={() => {
                        if (confirm(`${a.name ?? a.email}님을 관리자에서 내보낼까요? 바로 어드민에 들어올 수 없게 됩니다.`)) remove.mutate(a.id);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" /> 내보내기
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {isOwner && data.invites.length > 0 && (
        <Card>
          <CardContent className="p-0">
            <div className="px-5 py-3 border-b font-semibold">수락 대기 중인 초대</div>
            <div className="divide-y">
              {data.invites.map((i) => (
                <div key={i.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <div className="flex-1 min-w-[200px]">
                    <p className="font-medium text-sm">{i.email}</p>
                    <p className="text-xs text-muted-foreground">만든 날 {fmt(i.createdAt)} · {fmt(i.expiresAt)}까지</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => copyLink(i.invitePath)}>
                    <Copy className="h-3.5 w-3.5 mr-1" /> 링크 복사
                  </Button>
                  <Button variant="outline" size="sm" className="text-red-600" onClick={() => cancelInvite.mutate(i.id)}>
                    취소
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
