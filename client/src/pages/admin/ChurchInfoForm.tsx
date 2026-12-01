import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Clock, Globe, Link2, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import {
  CHURCH_INFO_KEYS,
  WORSHIP_GROUPS,
  WORSHIP_HOME_MAX,
  WORSHIP_SHOW_LABEL,
  WORSHIP_TIMES_MAX,
  homeWorshipTimes,
  toChurchInfo,
  type ChurchInfo,
  type WorshipGroup,
  type WorshipShow,
  type WorshipTime,
} from "@/lib/churchInfo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * 어드민 > 교회 정보 수정: 교회 이름·연락처·주소·예배시간·SNS 링크.
 * 저장하면 홈(예배시간·오시는 길), 오시는길 페이지, 헤더·푸터에 바로 반영됩니다.
 * 근거: 2026-11-28 사용자 요청
 */
type SiteConfigRow = { key: string; value: string };

const splitTime = (time: string) => {
  const [period, clock] = time.includes(" ") ? time.split(" ") : ["오전", time];
  return { period: period === "오후" ? "오후" : "오전", clock: clock ?? "" };
};

const isUrl = (v: string) => !v || /^https?:\/\/\S+$/i.test(v);

export default function ChurchInfoForm() {
  const qc = useQueryClient();
  const { data: rows } = useQuery({
    queryKey: ["site-config"],
    queryFn: () => api.get<SiteConfigRow[]>("/site-config"),
  });
  const [form, setForm] = useState<ChurchInfo | null>(null);

  useEffect(() => {
    if (rows && !form) setForm(toChurchInfo(rows));
  }, [rows, form]);

  const save = useMutation({
    mutationFn: async (info: ChurchInfo) => {
      const values: Record<string, string> = {
        [CHURCH_INFO_KEYS.name]: info.name.trim(),
        [CHURCH_INFO_KEYS.phone]: info.phone.trim(),
        [CHURCH_INFO_KEYS.address]: info.address.trim(),
        [CHURCH_INFO_KEYS.youtubeUrl]: info.youtubeUrl.trim(),
        [CHURCH_INFO_KEYS.instagramUrl]: info.instagramUrl.trim(),
        [CHURCH_INFO_KEYS.cafeUrl]: info.cafeUrl.trim(),
        [CHURCH_INFO_KEYS.worshipTimes]: JSON.stringify(info.worshipTimes),
      };
      // 한 번도 저장된 적 없는 항목도 저장해 둡니다(빈 SNS 링크 = 아이콘 숨김이 유지되도록)
      for (const [key, value] of Object.entries(values)) {
        const row = rows?.find((r) => r.key === key);
        if (!row || row.value !== value) await api.patch(`/site-config/${key}`, { value });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["site-config"] });
      toast.success("저장했습니다. 홈페이지에 바로 반영됩니다.");
    },
    onError: (e: any) => toast.error(e?.message ?? "저장하지 못했습니다"),
  });

  if (!form) return <div className="text-muted-foreground">불러오는 중…</div>;

  const set = <K extends keyof ChurchInfo>(k: K, v: ChurchInfo[K]) => setForm({ ...form, [k]: v });
  const setTime = (i: number, patch: Partial<WorshipTime>) =>
    set("worshipTimes", form.worshipTimes.map((w, j) => (j === i ? { ...w, ...patch } : w)));
  const moveTime = (i: number, to: number) => {
    if (to < 0 || to >= form.worshipTimes.length) return;
    const next = [...form.worshipTimes];
    const [row] = next.splice(i, 1);
    next.splice(to, 0, row);
    set("worshipTimes", next);
  };

  const submit = () => {
    if (!form.name.trim()) return toast.error("교회 이름을 입력해 주세요");
    if (!isUrl(form.youtubeUrl.trim()) || !isUrl(form.instagramUrl.trim()) || !isUrl(form.cafeUrl.trim()))
      return toast.error("링크는 https:// 로 시작하는 주소로 입력해 주세요");
    if (form.worshipTimes.length === 0) return toast.error("예배시간을 1개 이상 입력해 주세요");
    const badName = form.worshipTimes.findIndex((w) => !w.name.trim());
    if (badName >= 0) return toast.error(`${badName + 1}번째 예배 이름을 입력해 주세요`);
    const badTime = form.worshipTimes.findIndex((w) => !/^\d{1,2}:\d{2}$/.test(splitTime(w.time).clock));
    if (badTime >= 0) return toast.error(`${badTime + 1}번째 예배 시간을 09:20처럼 입력해 주세요`);
    const homeCount = form.worshipTimes.filter((w) => w.show !== "page").length;
    if (homeCount > WORSHIP_HOME_MAX) return toast.error(`홈에 보이는 예배는 ${WORSHIP_HOME_MAX}개까지입니다 (지금 ${homeCount}개)`);
    save.mutate({
      ...form,
      worshipTimes: form.worshipTimes.map((w) => ({
        group: w.group,
        name: w.name.trim(),
        time: w.time.trim(),
        place: w.place.trim(),
        show: w.show,
      })),
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" /> 기본 정보</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="church-name">교회 이름</Label>
            <Input id="church-name" className="mt-1" value={form.name} onChange={(e) => set("name", e.target.value)} />
            <p className="text-xs text-muted-foreground mt-1">홈페이지 헤더·푸터에 보입니다.</p>
          </div>
          <div>
            <Label htmlFor="church-phone">연락처</Label>
            <Input id="church-phone" className="mt-1" placeholder="02-0000-0000" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="church-address">주소</Label>
            <Input id="church-address" className="mt-1" value={form.address} onChange={(e) => set("address", e.target.value)} />
            <p className="text-xs text-muted-foreground mt-1">홈·오시는길 페이지의 주소와 지도에 쓰입니다.</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Clock className="h-5 w-5" /> 예배시간</CardTitle>
          <p className="text-sm text-muted-foreground">
            예배안내 페이지 표(구분별로 묶음)와 홈 하단 "예배 시간 및 장소"에 이 순서대로 보입니다.
            홈에는 "홈"이 들어간 예배만 최대 {WORSHIP_HOME_MAX}개(휴대폰은 위 4개) 보입니다.
            지금 홈에 {homeWorshipTimes(form.worshipTimes).length}개가 보입니다.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {form.worshipTimes.map((w, i) => {
            const { period, clock } = splitTime(w.time);
            return (
              <div key={i} className="rounded-lg border bg-muted/30 p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground">{i + 1}</span>
                  <div className="ml-auto flex gap-1">
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" aria-label="위로" disabled={i === 0} onClick={() => moveTime(i, i - 1)}>
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" aria-label="아래로" disabled={i === form.worshipTimes.length - 1} onClick={() => moveTime(i, i + 1)}>
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-red-600" aria-label="삭제" onClick={() => set("worshipTimes", form.worshipTimes.filter((_, j) => j !== i))}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-[7rem_1fr_auto]">
                  <div>
                    <Label className="text-xs">구분</Label>
                    <select
                      aria-label="구분"
                      className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                      value={w.group}
                      onChange={(e) => setTime(i, { group: e.target.value as WorshipGroup })}
                    >
                      {WORSHIP_GROUPS.map((g) => <option key={g}>{g}</option>)}
                    </select>
                  </div>
                  <div>
                    <Label className="text-xs">예배</Label>
                    <Input className="mt-1" placeholder="주일 1부 예배" value={w.name} onChange={(e) => setTime(i, { name: e.target.value })} />
                  </div>
                  <div>
                    <Label className="text-xs">시간</Label>
                    <div className="mt-1 flex gap-1">
                      <select
                        aria-label="오전/오후"
                        className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                        value={period}
                        onChange={(e) => setTime(i, { time: `${e.target.value} ${clock}` })}
                      >
                        <option>오전</option>
                        <option>오후</option>
                      </select>
                      <Input
                        aria-label="시각"
                        className="w-20"
                        placeholder="09:20"
                        value={clock}
                        onChange={(e) => setTime(i, { time: `${period} ${e.target.value.trim()}` })}
                      />
                    </div>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-[1fr_11rem]">
                  <div>
                    <Label className="text-xs">장소</Label>
                    <Input className="mt-1" placeholder="교회 2층 본당" value={w.place} onChange={(e) => setTime(i, { place: e.target.value })} />
                  </div>
                  <div>
                    <Label className="text-xs">보이는 곳</Label>
                    <select
                      aria-label="보이는 곳"
                      className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                      value={w.show}
                      onChange={(e) => setTime(i, { show: e.target.value as WorshipShow })}
                    >
                      {(Object.keys(WORSHIP_SHOW_LABEL) as WorshipShow[]).map((k) => (
                        <option key={k} value={k}>{WORSHIP_SHOW_LABEL[k]}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={form.worshipTimes.length >= WORSHIP_TIMES_MAX}
            onClick={() => set("worshipTimes", [...form.worshipTimes, { group: "주일", name: "", time: "오전 ", place: "", show: "both" }])}
          >
            <Plus className="h-4 w-4 mr-1.5" /> 예배 추가
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Link2 className="h-5 w-5" /> SNS 링크</CardTitle>
          <p className="text-sm text-muted-foreground">홈페이지 푸터 아이콘에 연결됩니다. 비워 두면 그 아이콘은 숨겨집니다.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="sns-youtube">유튜브</Label>
            <Input id="sns-youtube" className="mt-1" placeholder="https://www.youtube.com/@..." value={form.youtubeUrl} onChange={(e) => set("youtubeUrl", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="sns-instagram">인스타그램</Label>
            <Input id="sns-instagram" className="mt-1" placeholder="https://instagram.com/..." value={form.instagramUrl} onChange={(e) => set("instagramUrl", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="sns-cafe">카페</Label>
            <Input id="sns-cafe" className="mt-1" placeholder="https://cafe.naver.com/..." value={form.cafeUrl} onChange={(e) => set("cafeUrl", e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="outline" disabled={save.isPending} onClick={() => rows && setForm(toChurchInfo(rows))}>되돌리기</Button>
        <Button disabled={save.isPending} onClick={submit}>{save.isPending ? "저장 중…" : "저장"}</Button>
      </div>
    </div>
  );
}
