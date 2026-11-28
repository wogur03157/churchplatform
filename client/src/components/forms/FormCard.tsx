import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle } from "lucide-react";
import { api } from "@/lib/api";
import type { FormFieldDef } from "./DynamicFormFields";

/**
 * 페이지 안에 놓는 신청 폼 카드 (ys 디자인 NewFamilyInquiryForm 기준).
 * 어떤 폼 종류(formType)든 같은 디자인으로 그립니다 — 항목 수·종류가 달라도 모양 유지.
 * - 입력 항목: 어드민 > 폼 설정(formType)에서 옴, 제출하면 신청 내역에 쌓임
 * - 배치: 짧은 칸(텍스트·번호)은 두 칸씩, 선택형(체크박스·라디오)·드롭다운·긴 글은 한 줄 전체
 * 모달로 띄우는 폼(기도 요청, 팝업 연결 폼)은 BrandFormModal + DynamicFormFields를 씁니다.
 * 현재 사용: 새가족안내 문의신청(new-member). 근거: 2026-11-28 사용자 요청(페이지용 폼도 같은 디자인 유지)
 */
const inputStyle =
  "mt-1 block w-full min-w-0 rounded-lg border border-brand-gold/35 bg-white px-3 py-2 text-base font-normal focus:outline-brand-sage";

export type FormCardCopy = {
  eyebrow: string;
  title: string;
  description: string;
  submitLabel: string;
  pendingLabel: string;
  successTitle: string;
  successBody: string;
};

export default function FormCard({ formType, copy }: { formType: string; copy: FormCardCopy }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const { data: fields = [] } = useQuery({
    queryKey: ["form-fields", "active", formType],
    queryFn: () => api.get<FormFieldDef[]>(`/form-fields?activeOnly=true&formType=${encodeURIComponent(formType)}`),
  });

  const submit = useMutation({
    mutationFn: (fieldData: Record<string, string>) => api.post("/form-submissions", { formType, fieldData }),
    onSuccess: () => setSubmitted(true),
    onError: () => setError("제출 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요."),
  });

  const setValue = (label: string, value: string) => {
    setError(null);
    setValues((prev) => ({ ...prev, [label]: value }));
  };

  const titleId = `${formType}-form-title`;
  const cardClass = "min-w-0 rounded-[2rem] border border-brand-gold/15 bg-white p-5 sm:p-6 text-left text-brand-brown shadow-sm";

  if (submitted) {
    return (
      <div role="status" className={`${cardClass} flex flex-col items-center justify-center text-center gap-3`}>
        <CheckCircle className="h-10 w-10 text-brand-sage" aria-hidden="true" />
        <h3 className="text-2xl font-bold">{copy.successTitle}</h3>
        <p className="text-base text-brand-brown/65">{copy.successBody}</p>
      </div>
    );
  }

  return (
    <form
      aria-labelledby={titleId}
      onSubmit={(event) => {
        event.preventDefault();
        // 체크박스·라디오는 브라우저 required가 없어 직접 확인합니다
        const missing = fields.find((f) => f.required && !values[f.label]?.trim());
        if (missing) {
          setError(
            missing.fieldType === "checkbox" || missing.fieldType === "radio"
              ? `${missing.label}을(를) 하나 이상 선택해 주세요.`
              : `${missing.label}을(를) 입력해 주세요.`,
          );
          return;
        }
        submit.mutate(values);
      }}
      className={cardClass}
    >
      <span className="text-xs font-bold text-brand-sage tracking-[0.15em]">{copy.eyebrow}</span>
      <h3 id={titleId} className="mt-1 flex items-center gap-2 text-2xl font-bold">
        {copy.title} <ArrowRight className="size-5 text-brand-sage" aria-hidden="true" />
      </h3>
      <p className="mt-2 text-base leading-relaxed text-brand-brown/65">{copy.description}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm font-medium">
        {fields.map((field) => {
          const id = `${formType}-field-${field.id}`;
          const required = Boolean(field.required);
          const value = values[field.label] ?? "";
          const options = field.options ?? [];

          if (field.fieldType === "checkbox" || field.fieldType === "radio") {
            const selected = value.split(", ").filter(Boolean);
            return (
              <fieldset key={field.id} className="min-w-0 sm:col-span-2">
                <legend className="mb-1">{field.label}</legend>
                <div className="flex flex-wrap gap-x-4">
                  {options.map((opt) => (
                    <label key={opt} className="inline-flex min-h-10 items-center gap-1.5 cursor-pointer">
                      <input
                        type={field.fieldType}
                        name={id}
                        value={opt}
                        checked={field.fieldType === "radio" ? value === opt : selected.includes(opt)}
                        onChange={(e) => {
                          if (field.fieldType === "radio") return setValue(field.label, opt);
                          const next = e.target.checked ? [...selected, opt] : selected.filter((v) => v !== opt);
                          setValue(field.label, options.filter((o) => next.includes(o)).join(", "));
                        }}
                        className="size-4 accent-brand-sage"
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          }

          const wide = field.fieldType === "textarea" || field.fieldType === "dropdown";
          return (
            <label key={field.id} htmlFor={id} className={wide ? "sm:col-span-2" : undefined}>
              {field.label}
              {field.fieldType === "textarea" ? (
                <textarea
                  id={id}
                  rows={3}
                  required={required}
                  value={value}
                  placeholder={field.placeholder ?? ""}
                  onChange={(e) => setValue(field.label, e.target.value)}
                  className={`${inputStyle} resize-none`}
                />
              ) : field.fieldType === "dropdown" ? (
                <select
                  id={id}
                  required={required}
                  value={value}
                  onChange={(e) => setValue(field.label, e.target.value)}
                  className={`${inputStyle} cursor-pointer`}
                >
                  <option value="">{field.placeholder || "선택해 주세요"}</option>
                  {options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input
                  id={id}
                  type={field.fieldType === "number" ? "tel" : "text"}
                  autoComplete={field.fieldType === "number" ? "tel" : field.label === "이름" ? "name" : undefined}
                  required={required}
                  value={value}
                  onChange={(e) => setValue(field.label, e.target.value)}
                  className={inputStyle}
                />
              )}
            </label>
          );
        })}
      </div>
      <div className="mt-3">
        <button
          type="submit"
          disabled={submit.isPending}
          className="w-full rounded-full bg-brand-brown px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sage disabled:opacity-60 cursor-pointer"
        >
          {submit.isPending ? copy.pendingLabel : copy.submitLabel}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>
      )}
    </form>
  );
}
