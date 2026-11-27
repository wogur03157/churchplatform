import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type FormTypeRow = {
  id: number;
  key: string;
  name: string;
  description: string | null;
  kind: "fields" | "prayer";
  isSystem: number;
  status: "active" | "inactive";
  displayOrder: number;
};

/** 폼 종류 목록 (폼 설정 탭·신청 내역 탭·팝업 연결할 폼) */
export function useFormTypes(activeOnly = false) {
  return useQuery({
    queryKey: ["form-types", activeOnly ? "active" : "all"],
    queryFn: () => api.get<FormTypeRow[]>(`/form-types${activeOnly ? "?activeOnly=true" : ""}`),
  });
}
