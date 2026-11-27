import { useState } from "react";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardList } from "lucide-react";
import { useFormTypes } from "@/lib/formTypes";

// 기도의 집은 화면이 고정된 폼이라 항목 순서를 여기 둡니다(PrayerRequestModal과 같은 순서)
const PRAYER_KEY_ORDER = ["작성방식", "이름", "연락처", "기도분야", "기도내용"];

// 탭은 폼 종류 목록(form_types)에서 만듭니다. 폼이 늘어나면 탭도 자동으로 늘어납니다. 근거: 2차 결정 Q5

export default function AdminFormSubmissions() {
  const [activeType, setActiveType] = useState("");
  const { data: formTypes = [] } = useFormTypes();
  // DB(JSON)는 항목 순서를 보존하지 않아서, 폼 설정의 항목 순서대로 다시 정렬해 보여 줍니다
  const { data: allFields = [] } = useQuery({
    queryKey: ["form-fields", "all"],
    queryFn: () => api.get<{ formType: string; label: string; displayOrder: number }[]>("/form-fields"),
  });
  const orderedEntries = (formType: string | null, data: Record<string, string>) => {
    const type = formType ?? "new-member";
    const order =
      type === "prayer"
        ? PRAYER_KEY_ORDER
        : allFields.filter((f) => f.formType === type).sort((a, b) => a.displayOrder - b.displayOrder).map((f) => f.label);
    const rank = (k: string) => (order.indexOf(k) === -1 ? order.length : order.indexOf(k));
    return Object.entries(data).sort(([a], [b]) => rank(a) - rank(b));
  };
  const FORM_TYPES = [
    { value: "", label: "전체" },
    ...formTypes.map((t) => ({ value: t.key, label: t.status === "active" ? t.name : `${t.name} (사용 안 함)` })),
  ];

  const { data: submissions, isLoading } = useQuery({
    queryKey: ["form-submissions", activeType],
    queryFn: () => api.get<any[]>(`/form-submissions${activeType ? `?formType=${activeType}` : ""}`),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">신청 내역</h1>
        <p className="text-muted-foreground mt-1">폼 제출 내역을 조회합니다</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {FORM_TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => setActiveType(t.value)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              activeType === t.value
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background border-border hover:bg-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
        <Badge variant="outline" className="ml-auto self-center">총 {(submissions ?? []).length}건</Badge>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />)}
        </div>
      ) : (submissions ?? []).length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">아직 신청 내역이 없습니다.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {(submissions ?? []).map((item: any) => {
            const fields = item.fieldData as Record<string, string>;
            const typeLabel = FORM_TYPES.find((t) => t.value === item.formType)?.label ?? item.formType ?? "문의 신청";
            return (
              <Card key={item.id}>
                <CardContent className="py-4 px-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="grid gap-1.5 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="secondary" className="text-xs">{typeLabel}</Badge>
                      </div>
                      {orderedEntries(item.formType, fields).map(([key, val]) => (
                        <div key={key} className="flex gap-3 text-sm">
                          <span className="text-muted-foreground w-20 shrink-0">{key}</span>
                          <span className="font-medium whitespace-pre-wrap break-words min-w-0">{val}</span>
                        </div>
                      ))}
                    </div>
                    <div className="text-xs text-muted-foreground shrink-0">
                      {new Date(item.submittedAt).toLocaleString("ko-KR")}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
