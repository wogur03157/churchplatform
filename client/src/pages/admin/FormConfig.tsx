import { useState } from "react";
import { api } from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import { useFormTypes, type FormTypeRow } from "@/lib/formTypes";

const FIELD_TYPE_LABEL: Record<string, string> = {
  text: "텍스트",
  number: "숫자/전화",
  dropdown: "드롭다운",
  textarea: "장문 텍스트",
  radio: "선택 버튼 (하나, 팝업 폼용)",
  checkbox: "선택 버튼 (여러 개, 팝업 폼용)",
};
const OPTION_FIELD_TYPES = ["dropdown", "radio", "checkbox"];

/** 기도 요청(고정 폼)의 항목. PrayerRequestModal과 같은 순서 */
const PRAYER_FIXED_FIELDS = [
  { label: "작성방식", note: "무기명 / 기명 중 선택" },
  { label: "이름", note: "기명일 때만 입력 (무기명이면 \"익명\")" },
  { label: "연락처", note: "선택 입력 (답변이 필요할 때)" },
  { label: "기도분야", note: "영적 성장 및 믿음 / 가정과 자녀 / 건강 및 치유 / 직장과 사업·진로 / 기타 기도제목 중 선택" },
  { label: "기도내용", note: "자유롭게 작성" },
];

type NewFieldState = {
  label: string;
  fieldType: string;
  placeholder: string;
  required: boolean;
  options: string;
};

const EMPTY_NEW_FIELD: NewFieldState = { label: "", fieldType: "text", placeholder: "", required: false, options: "" };

export default function AdminFormConfig() {
  const qc = useQueryClient();
  const [activeType, setActiveType] = useState("new-member");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newField, setNewField] = useState<NewFieldState>(EMPTY_NEW_FIELD);
  const [showAddType, setShowAddType] = useState(false);
  const [newType, setNewType] = useState({ key: "", name: "" });

  // 탭은 폼 종류 목록에서 만듭니다. 기도 요청은 화면이 고정된 폼이라 항목 편집 대신 안내만 보여 줍니다.
  // 근거: 2차 결정 Q5(항목 편집 제외), 2026-12-04 결정(탭은 보이게)
  const { data: formTypes = [] } = useFormTypes();
  const FORM_TYPES = formTypes;
  const activeTypeRow: FormTypeRow | undefined = FORM_TYPES.find((t) => t.key === activeType);
  const isFixedForm = activeTypeRow?.kind === "prayer";

  const invalidateTypes = () => qc.invalidateQueries({ queryKey: ["form-types"] });
  const createTypeMutation = useMutation({
    mutationFn: (data: { key: string; name: string }) => api.post<FormTypeRow>("/form-types", data),
    onSuccess: (row) => {
      invalidateTypes();
      toast.success("폼 종류가 추가되었습니다");
      setShowAddType(false);
      setNewType({ key: "", name: "" });
      setActiveType(row.key);
    },
    onError: (e: any) => toast.error(e?.message ?? "오류가 발생했습니다"),
  });
  const updateTypeMutation = useMutation({
    mutationFn: ({ id, ...data }: Partial<FormTypeRow> & { id: number }) => api.patch(`/form-types/${id}`, data),
    onSuccess: () => { invalidateTypes(); toast.success("저장되었습니다"); },
    onError: () => toast.error("오류가 발생했습니다"),
  });
  const deleteTypeMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/form-types/${id}`),
    onSuccess: () => { invalidateTypes(); toast.success("삭제되었습니다"); setActiveType("new-member"); },
    onError: (e: any) => toast.error(e?.message ?? "오류가 발생했습니다"),
  });

  const { data: fields, isLoading } = useQuery({
    queryKey: ["form-fields", activeType],
    queryFn: () => api.get<any[]>(`/form-fields?formType=${activeType}`),
    enabled: !isFixedForm,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["form-fields", activeType] });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: any) => api.patch(`/form-fields/${id}`, data),
    onSuccess: () => { invalidate(); toast.success("저장되었습니다"); },
    onError: () => toast.error("오류가 발생했습니다"),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post("/form-fields", data),
    onSuccess: () => {
      invalidate();
      toast.success("필드가 추가되었습니다");
      setNewField(EMPTY_NEW_FIELD);
      setShowAddForm(false);
    },
    onError: () => toast.error("오류가 발생했습니다"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/form-fields/${id}`),
    onSuccess: () => { invalidate(); toast.success("삭제되었습니다"); },
    onError: () => toast.error("오류가 발생했습니다"),
  });

  const handleCreate = () => {
    if (!newField.label.trim()) return toast.error("필드 이름을 입력해주세요");
    if (!newField.fieldType) return toast.error("필드 타입을 선택해주세요");
    const sorted = [...(fields ?? [])].sort((a, b) => a.displayOrder - b.displayOrder);
    const maxOrder = sorted.length > 0 ? sorted[sorted.length - 1].displayOrder : 0;
    createMutation.mutate({
      formType: activeType,
      label: newField.label.trim(),
      fieldType: newField.fieldType,
      placeholder: newField.placeholder.trim() || null,
      required: newField.required ? 1 : 0,
      options: OPTION_FIELD_TYPES.includes(newField.fieldType) && newField.options.trim()
        ? newField.options.split(",").map((s) => s.trim()).filter(Boolean)
        : null,
      displayOrder: maxOrder + 10,
      status: "active",
    });
  };

  const sorted = [...(fields ?? [])].sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">신청서 양식</h1>
        <p className="text-muted-foreground mt-1">홈페이지 신청서의 종류와 입력 항목을 관리합니다.</p>
      </div>

      {/* 탭 */}
      <div className="flex gap-2 flex-wrap">
        {FORM_TYPES.map((t) => (
          <button
            key={t.key}
            onClick={() => { setActiveType(t.key); setShowAddForm(false); }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              activeType === t.key
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background border-border hover:bg-muted"
            } ${t.status !== "active" ? "opacity-60" : ""}`}
          >
            {t.name}
          </button>
        ))}
        <button
          onClick={() => setShowAddType((v) => !v)}
          className="px-4 py-1.5 rounded-full text-sm font-medium border border-dashed hover:bg-muted inline-flex items-center gap-1"
        >
          <Plus className="h-3.5 w-3.5" /> 폼 종류 추가
        </button>
      </div>

      {showAddType && (
        <Card>
          <CardContent className="pt-5 space-y-4">
            <h3 className="font-semibold">새 폼 종류</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>폼 이름 *</Label>
                <Input className="mt-1" placeholder="예) 여름성경학교 신청" value={newType.name} onChange={(e) => setNewType((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div>
                <Label>폼 키 * (영문 소문자·숫자·하이픈, 나중에 못 바꿈)</Label>
                <Input className="mt-1" placeholder="예) vbs-2027" value={newType.key} onChange={(e) => setNewType((p) => ({ ...p, key: e.target.value.toLowerCase() }))} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => createTypeMutation.mutate(newType)} disabled={createTypeMutation.isPending}>추가</Button>
              <Button variant="outline" onClick={() => setShowAddType(false)}>취소</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTypeRow && (
        <Card>
          <CardContent className="py-4 px-5 flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <Label className="text-xs text-muted-foreground">폼 이름 (신청 내역 탭·모달 제목)</Label>
              <Input
                key={activeTypeRow.id}
                className="mt-1"
                defaultValue={activeTypeRow.name}
                onBlur={(e) => {
                  const name = e.target.value.trim();
                  if (name && name !== activeTypeRow.name) updateTypeMutation.mutate({ id: activeTypeRow.id, name });
                }}
              />
            </div>
            <div className="text-xs text-muted-foreground">
              키 <code className="px-1 py-0.5 rounded bg-muted">{activeTypeRow.key}</code>
              {activeTypeRow.isSystem ? <Badge variant="secondary" className="ml-2 text-xs">기본 폼</Badge> : null}
            </div>
            {!isFixedForm && <div className="flex items-center gap-2">
              <Switch
                checked={activeTypeRow.status === "active"}
                onCheckedChange={(v) => updateTypeMutation.mutate({ id: activeTypeRow.id, status: v ? "active" : "inactive" })}
              />
              <span className="text-sm">{activeTypeRow.status === "active" ? "신청 받는 중" : "사용 안 함"}</span>
            </div>}
            {!activeTypeRow.isSystem && (
              <Button
                variant="outline"
                size="sm"
                className="text-red-600"
                onClick={() => {
                  if (confirm(`"${activeTypeRow.name}" 폼과 항목을 삭제할까요? 신청 내역은 남습니다.`)) deleteTypeMutation.mutate(activeTypeRow.id);
                }}
              >
                폼 삭제
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {isFixedForm ? (
        <Card>
          <CardContent className="py-5 px-5 space-y-4">
            <p className="text-sm text-muted-foreground">
              이 신청서는 화면 모양이 정해져 있어 항목을 추가하거나 바꿀 수 없습니다. 홈페이지의 기도 요청 버튼에서 아래 항목으로 받습니다.
            </p>
            <div className="divide-y rounded-lg border">
              {PRAYER_FIXED_FIELDS.map((f) => (
                <div key={f.label} className="flex items-start gap-4 px-4 py-3">
                  <span className="font-medium w-20 shrink-0">{f.label}</span>
                  <span className="text-sm text-muted-foreground">{f.note}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">받은 기도 요청은 "신청 내역"의 기도 요청 탭에서 볼 수 있습니다.</p>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="space-y-2">{[1,2,3].map((i) => <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />)}</div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {sorted.map((field: any, idx) => (
                <div key={field.id} className={`flex items-center gap-4 px-5 py-3.5 ${field.status !== "active" ? "opacity-50" : ""}`}>
                  <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium">{field.label}</span>
                      <Badge variant="outline" className="text-xs">{FIELD_TYPE_LABEL[field.fieldType] ?? field.fieldType}</Badge>
                      {field.required ? <Badge variant="destructive" className="text-xs">필수</Badge> : <Badge variant="secondary" className="text-xs">선택</Badge>}
                    </div>
                    {field.placeholder && <p className="text-xs text-muted-foreground mt-0.5">{field.placeholder}</p>}
                    {field.options && <p className="text-xs text-muted-foreground mt-0.5">옵션: {(field.options as string[]).join(", ")}</p>}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex flex-col gap-0.5">
                      <button className="text-muted-foreground hover:text-foreground text-xs leading-none disabled:opacity-30" onClick={() => updateMutation.mutate({ id: field.id, displayOrder: field.displayOrder - 11 })} disabled={idx === 0}>▲</button>
                      <button className="text-muted-foreground hover:text-foreground text-xs leading-none disabled:opacity-30" onClick={() => updateMutation.mutate({ id: field.id, displayOrder: field.displayOrder + 11 })} disabled={idx === sorted.length - 1}>▼</button>
                    </div>
                    <Switch checked={field.status === "active"} onCheckedChange={() => updateMutation.mutate({ id: field.id, status: field.status === "active" ? "inactive" : "active" })} />
                    <button className="text-muted-foreground hover:text-red-500 transition-colors" onClick={() => { if (confirm(`"${field.label}" 항목을 삭제할까요?`)) deleteMutation.mutate(field.id); }}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 필드 추가 */}
      {isFixedForm ? null : showAddForm ? (
        <Card>
          <CardContent className="pt-5 space-y-4">
            <h3 className="font-semibold">새 필드 추가</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>필드 이름 *</Label>
                <Input className="mt-1" placeholder="예) 이름" value={newField.label} onChange={(e) => setNewField((p) => ({ ...p, label: e.target.value }))} />
              </div>
              <div>
                <Label>필드 타입 *</Label>
                <Select value={newField.fieldType} onValueChange={(v) => setNewField((p) => ({ ...p, fieldType: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(FIELD_TYPE_LABEL).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>플레이스홀더</Label>
                <Input className="mt-1" placeholder="입력 힌트 텍스트" value={newField.placeholder} onChange={(e) => setNewField((p) => ({ ...p, placeholder: e.target.value }))} />
              </div>
              {OPTION_FIELD_TYPES.includes(newField.fieldType) && (
                <div>
                  <Label>옵션 (쉼표로 구분)</Label>
                  <Input className="mt-1" placeholder="예) 남, 여" value={newField.options} onChange={(e) => setNewField((p) => ({ ...p, options: e.target.value }))} />
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={newField.required} onCheckedChange={(v) => setNewField((p) => ({ ...p, required: v }))} />
              <span className="text-sm">필수 입력</span>
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={handleCreate} disabled={createMutation.isPending}>추가</Button>
              <Button variant="outline" onClick={() => { setShowAddForm(false); setNewField(EMPTY_NEW_FIELD); }}>취소</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Button variant="outline" onClick={() => setShowAddForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          필드 추가
        </Button>
      )}
    </div>
  );
}
