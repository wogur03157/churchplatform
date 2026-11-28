import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

/**
 * 교회 정보 (어드민 > 교회 정보 수정, DB site_config). DB에 값이 없으면 아래 기본값을 씁니다.
 * 홈 예배시간·오시는 길·푸터 SNS 링크·헤더/푸터 교회 이름이 이 값을 씁니다.
 * 근거: 2026-11-28 사용자 요청("교회 이름, 연락처, 주소, 예배시간, 유튜브, 인스타, 카페 링크 설정")
 */
export type WorshipTime = {
  /** 예배 이름 (PC, 예: 주일 1부 예배) */
  type: string;
  /** 짧은 이름 (휴대폰·태블릿·작은 PC, 예: 1부예배) */
  short: string;
  /** 시간 (예: 오전 09:20) */
  time: string;
  /** 장소 (PC, 예: 교회 2층 본당) */
  place: string;
  /** 짧은 장소 (예: 2층 본당) */
  shortPlace: string;
};

export type ChurchInfo = {
  name: string;
  phone: string;
  address: string;
  youtubeUrl: string;
  instagramUrl: string;
  cafeUrl: string;
  worshipTimes: WorshipTime[];
};

/** site_config 키 */
export const CHURCH_INFO_KEYS = {
  name: "church_name",
  phone: "church_phone",
  address: "map_address",
  youtubeUrl: "sns_youtube_url",
  instagramUrl: "sns_instagram_url",
  cafeUrl: "sns_cafe_url",
  worshipTimes: "worship_times",
} as const;

export const WORSHIP_TIMES_MAX = 6;

export const DEFAULT_CHURCH_INFO: ChurchInfo = {
  name: "영신교회",
  phone: "02-2602-8002",
  address: "서울특별시 양천구 목동로 19길 28",
  youtubeUrl: "https://www.youtube.com/@youngshin-church",
  instagramUrl: "https://instagram.com/youngshin_church",
  cafeUrl: "https://cafe.naver.com/youngshinchurch",
  worshipTimes: [
    { type: "주일 1부 예배", short: "1부예배", time: "오전 09:20", place: "교회 2층 본당", shortPlace: "2층 본당" },
    { type: "주일 2부 예배", short: "2부예배", time: "오전 11:20", place: "교회 2층 본당", shortPlace: "2층 본당" },
    { type: "다음세대 예배", short: "다음세대", time: "오전 11:30", place: "각 교육부실", shortPlace: "각 교육부실" },
    { type: "금요 기도집회", short: "금요기도", time: "오후 08:30", place: "교회 2층 본당", shortPlace: "2층 본당" },
    { type: "수요 성경대학", short: "수요성경", time: "오후 07:30", place: "교회 2층 본당", shortPlace: "2층 본당" },
  ],
};

type SiteConfigRow = { key: string; value: string };

export function parseWorshipTimes(raw: string | undefined): WorshipTime[] | null {
  if (!raw) return null;
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return null;
    const rows = list
      .map((r) => ({
        type: String(r?.type ?? "").trim(),
        short: String(r?.short ?? "").trim(),
        time: String(r?.time ?? "").trim(),
        place: String(r?.place ?? "").trim(),
        shortPlace: String(r?.shortPlace ?? "").trim(),
      }))
      .filter((r) => r.type && r.time)
      .map((r) => ({ ...r, short: r.short || r.type, shortPlace: r.shortPlace || r.place }))
      .slice(0, WORSHIP_TIMES_MAX);
    return rows.length ? rows : null;
  } catch {
    return null;
  }
}

export function toChurchInfo(rows: SiteConfigRow[]): ChurchInfo {
  const get = (key: string) => rows.find((r) => r.key === key)?.value?.trim() || "";
  // SNS 링크는 저장된 적이 있으면 빈 값도 그대로(= 아이콘 숨김), 저장된 적 없으면 기본값
  const link = (key: string, fallback: string) => {
    const row = rows.find((r) => r.key === key);
    return row ? row.value.trim() : fallback;
  };
  const d = DEFAULT_CHURCH_INFO;
  return {
    name: get(CHURCH_INFO_KEYS.name) || d.name,
    phone: get(CHURCH_INFO_KEYS.phone) || d.phone,
    address: get(CHURCH_INFO_KEYS.address) || d.address,
    youtubeUrl: link(CHURCH_INFO_KEYS.youtubeUrl, d.youtubeUrl),
    instagramUrl: link(CHURCH_INFO_KEYS.instagramUrl, d.instagramUrl),
    cafeUrl: link(CHURCH_INFO_KEYS.cafeUrl, d.cafeUrl),
    worshipTimes: parseWorshipTimes(get(CHURCH_INFO_KEYS.worshipTimes)) ?? d.worshipTimes,
  };
}

export function useChurchInfo(): ChurchInfo {
  const { data } = useQuery({
    queryKey: ["site-config"],
    queryFn: () => api.get<SiteConfigRow[]>("/site-config"),
    staleTime: 5 * 60 * 1000,
  });
  return useMemo(() => toChurchInfo(data ?? []), [data]);
}
