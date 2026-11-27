import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { api } from "@/lib/api";
import {
  BrandFormError,
  BrandFormModal,
  BrandFormSuccess,
  brandSubmitClass,
} from "./BrandFormModal";
import DynamicFormFields, { type FormFieldDef } from "./DynamicFormFields";

type FormTypeRow = { key: string; name: string; description: string | null; status: string };

/**
 * 폼 설정에서 만든 폼을 공통 모달로 엽니다. 팝업 "신청하기"에서 사용.
 * 근거: 2차 결정 Q5, 3차 결정 5-2·6-1
 */
export default function FormModal({
  formType,
  open,
  onClose,
}: {
  formType: string | null;
  open: boolean;
  onClose: () => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setValues({});
      setSubmitted(false);
    }
  }, [open, formType]);

  const { data: types = [] } = useQuery({
    queryKey: ["form-types", "active"],
    queryFn: () => api.get<FormTypeRow[]>("/form-types?activeOnly=true"),
    enabled: open && Boolean(formType),
    staleTime: 60 * 1000,
  });
  const { data: fields = [], isLoading } = useQuery({
    queryKey: ["form-fields", "active", formType],
    queryFn: () => api.get<FormFieldDef[]>(`/form-fields?activeOnly=true&formType=${encodeURIComponent(formType ?? "")}`),
    enabled: open && Boolean(formType),
  });

  const submit = useMutation({
    mutationFn: () => api.post("/form-submissions", { formType, fieldData: values }),
    onSuccess: () => setSubmitted(true),
  });

  const type = types.find((t) => t.key === formType);

  return (
    <BrandFormModal
      open={open && Boolean(formType)}
      onClose={onClose}
      title={type?.name ?? "신청하기"}
      subtitle={type?.description ?? undefined}
    >
      {submitted ? (
        <BrandFormSuccess
          title="신청이 접수되었습니다"
          message="보내주신 내용을 확인한 뒤 연락드리겠습니다."
          onClose={onClose}
        />
      ) : isLoading ? (
        <p className="text-sm text-brand-brown/60 text-center py-10">불러오는 중입니다…</p>
      ) : fields.length === 0 ? (
        <p className="text-sm text-brand-brown/60 text-center py-10">지금은 신청을 받고 있지 않습니다.</p>
      ) : (
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            submit.mutate();
          }}
        >
          <DynamicFormFields
            fields={fields}
            values={values}
            onChange={(label, value) => setValues((prev) => ({ ...prev, [label]: value }))}
          />
          <BrandFormError message={submit.isError ? "보내지 못했습니다. 잠시 후 다시 시도해 주세요." : null} />
          <button type="submit" disabled={submit.isPending} className={brandSubmitClass}>
            <Send className="w-4 h-4" />
            {submit.isPending ? "보내는 중…" : "신청하기"}
          </button>
        </form>
      )}
    </BrandFormModal>
  );
}
