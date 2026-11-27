import { brandInputClass, brandLabelClass } from "./BrandFormModal";

export type FormFieldDef = {
  id: number;
  label: string;
  fieldType: "text" | "number" | "textarea" | "dropdown" | "checkbox" | "radio";
  placeholder: string | null;
  required: number | boolean;
  options: string[] | null;
};

/**
 * 폼 설정(form_fields) 항목을 공통 폼 모달 스타일로 그립니다.
 * 값은 항목 이름(label)을 키로 모읍니다 → 신청 내역에 그대로 보입니다.
 */
export default function DynamicFormFields({
  fields,
  values,
  onChange,
}: {
  fields: FormFieldDef[];
  values: Record<string, string>;
  onChange: (label: string, value: string) => void;
}) {
  return (
    <>
      {fields.map((field) => {
        const id = `form-field-${field.id}`;
        const required = Boolean(field.required);
        const value = values[field.label] ?? "";
        const options = field.options ?? [];
        return (
          <div key={field.id} className="space-y-1.5">
            <label id={`${id}-label`} htmlFor={id} className={brandLabelClass}>
              {field.label}
              {required && <span className="text-brand-sage ml-0.5">*</span>}
            </label>
            {field.fieldType === "textarea" ? (
              <textarea
                id={id}
                required={required}
                rows={4}
                value={value}
                placeholder={field.placeholder ?? ""}
                onChange={(e) => onChange(field.label, e.target.value)}
                className={`${brandInputClass} resize-none`}
              />
            ) : field.fieldType === "dropdown" ? (
              <select
                id={id}
                required={required}
                value={value}
                onChange={(e) => onChange(field.label, e.target.value)}
                className={`${brandInputClass} cursor-pointer`}
              >
                <option value="">{field.placeholder || "선택해 주세요"}</option>
                {options.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            ) : field.fieldType === "radio" || field.fieldType === "checkbox" ? (
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`${id}-label`}>
                {options.map((opt) => {
                  const selected =
                    field.fieldType === "radio"
                      ? value === opt
                      : value.split(", ").filter(Boolean).includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        if (field.fieldType === "radio") return onChange(field.label, opt);
                        const current = value.split(", ").filter(Boolean);
                        const next = selected ? current.filter((v) => v !== opt) : [...current, opt];
                        onChange(field.label, next.join(", "));
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        selected
                          ? "bg-brand-brown text-white border-brand-brown shadow-md"
                          : "bg-white text-brand-brown/70 border-brand-gold/20 hover:text-brand-brown"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <input
                id={id}
                type={field.fieldType === "number" ? "tel" : "text"}
                required={required}
                value={value}
                placeholder={field.placeholder ?? ""}
                onChange={(e) => onChange(field.label, e.target.value)}
                className={brandInputClass}
              />
            )}
          </div>
        );
      })}
    </>
  );
}
