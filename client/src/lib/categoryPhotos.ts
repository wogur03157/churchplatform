import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

/**
 * 어드민 "이미지"의 분류(photoCategory)에 발행된 사진 목록. 없으면 빈 배열(슬라이드 숨김).
 * 사진 파일은 uploads(나중에 스토리지), 목록은 DB. 초기 사진은 seed/ → scripts/seed-category-photos.mjs.
 * 부서·행복한대학 사진 슬라이드에서 사용. 근거: 피드백 체크리스트 ⑤
 */
const EMPTY: string[] = [];

export function useCategoryPhotos(photoCategory: string | undefined): string[] {
  const { data } = useQuery({
    queryKey: ["images", "public", photoCategory],
    queryFn: () => api.get<{ url: string }[]>(`/images?category=${encodeURIComponent(photoCategory!)}&publishedOnly=true`),
    enabled: Boolean(photoCategory),
    staleTime: 60 * 1000,
    retry: 1,
  });
  // 슬라이더는 사진 목록이 바뀌면 첫 장으로 돌아가므로, 같은 내용이면 같은 배열을 돌려줍니다
  return useMemo(() => {
    const urls = (data ?? []).map((img) => img.url).filter(Boolean);
    return urls.length ? urls : EMPTY;
  }, [data]);
}
