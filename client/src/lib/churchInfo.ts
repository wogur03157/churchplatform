import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

/**
 * 교회 정보 (어드민 > 교회 정보 수정, DB site_config). DB에 값이 없으면 아래 기본값을 씁니다.
 * 홈 예배시간·오시는 길·푸터 SNS 링크·헤더/푸터 교회 이름이 이 값을 씁니다.
 * 근거: 2026-11-28 사용자 요청("교회 이름, 연락처, 주소, 예배시간, 유튜브, 인스타, 카페 링크 설정")
 */
export const WORSHIP_GROUPS = ["주일", "다음세대", "주중"] as const;
export type WorshipGroup = (typeof WORSHIP_GROUPS)[number];

/** 어디에 보일지: 둘 다 / 예배안내 표만 / 홈만 */
export type WorshipShow = "both" | "page" | "home";
export const WORSHIP_SHOW_LABEL: Record<WorshipShow, string> = {
  both: "홈 + 예배안내",
  page: "예배안내만",
  home: "홈만",
};

/**
 * 예배 1줄. 예배안내 페이지 표(구분·예배·시간·장소)와 홈 하단 "예배 시간 및 장소"가 같은 목록을 씁니다.
 * 근거: 2026-11-28 4차 피드백 확인 답변 (짧은 이름 안 씀, 예배안내 표를 어드민 정보와 연결)
 */
export type WorshipTime = {
  /** 구분 (예배안내 표에서 묶는 기준) */
  group: WorshipGroup;
  /** 예배 이름 (예: 주일 1부 예배, 유아부) */
  name: string;
  /** 시간 (예: 오전 09:20) */
  time: string;
  /** 장소 (예: 교회 2층 본당) */
  place: string;
  show: WorshipShow;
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

/** 홈에 보이는 예배는 최대 6개 (휴대폰은 위 4개) */
export const WORSHIP_HOME_MAX = 6;
export const WORSHIP_TIMES_MAX = 20;

export const DEFAULT_CHURCH_INFO: ChurchInfo = {
  name: "영신교회",
  phone: "02-2602-8002",
  address: "서울특별시 양천구 목동로 19길 28",
  youtubeUrl: "https://www.youtube.com/@youngshin-church",
  instagramUrl: "https://instagram.com/youngshin_church",
  cafeUrl: "https://cafe.naver.com/youngshinchurch",
  worshipTimes: [
    { group: "주일", name: "주일 1부 예배", time: "오전 09:20", place: "교회 2층 본당", show: "both" },
    { group: "주일", name: "주일 2부 예배", time: "오전 11:20", place: "교회 2층 본당", show: "both" },
    { group: "다음세대", name: "다음세대 예배", time: "오전 11:30", place: "각 교육부실", show: "home" },
    { group: "다음세대", name: "유아부", time: "오전 11:30", place: "3층 유아부실", show: "page" },
    { group: "다음세대", name: "유치부", time: "오전 11:30", place: "1층 푸른풀밭", show: "page" },
    { group: "다음세대", name: "초등부", time: "오전 11:30", place: "1층 쉴만한물가", show: "page" },
    { group: "다음세대", name: "청소년부(SFC)", time: "오전 11:30", place: "B1층 기쁨홀", show: "page" },
    { group: "다음세대", name: "청년부", time: "오후 02:00", place: "교회 2층 본당", show: "page" },
    { group: "주중", name: "수요 성경대학", time: "오후 07:30", place: "교회 2층 본당", show: "both" },
    { group: "주중", name: "금요 기도집회", time: "오후 08:30", place: "교회 2층 본당", show: "both" },
  ],
};

type SiteConfigRow = { key: string; value: string };

const isGroup = (v: unknown): v is WorshipGroup => WORSHIP_GROUPS.includes(v as WorshipGroup);
const isShow = (v: unknown): v is WorshipShow => v === "both" || v === "page" || v === "home";

export function parseWorshipTimes(raw: string | undefined): WorshipTime[] | null {
  if (!raw) return null;
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return null;
    const rows = list
      .map((r): WorshipTime => {
        // 예전 형식(type/short/shortPlace)도 읽습니다
        const name = String(r?.name ?? r?.type ?? "").trim();
        const group: WorshipGroup = isGroup(r?.group) ? r.group : /수요|금요/.test(name) ? "주중" : /다음세대|부$/.test(name) ? "다음세대" : "주일";
        return {
          group,
          name,
          time: String(r?.time ?? "").trim(),
          place: String(r?.place ?? "").trim(),
          show: isShow(r?.show) ? r.show : "both",
        };
      })
      .filter((r) => r.name && r.time)
      .slice(0, WORSHIP_TIMES_MAX);
    return rows.length ? rows : null;
  } catch {
    return null;
  }
}

/** 홈 하단에 보일 예배 (목록 순서, 최대 6개) */
export const homeWorshipTimes = (list: WorshipTime[]) => list.filter((w) => w.show !== "page").slice(0, WORSHIP_HOME_MAX);

/** 예배안내 표: 구분 순서(주일→다음세대→주중)로 묶고, 구분 안에서는 목록 순서 */
export const worshipTableGroups = (list: WorshipTime[]) =>
  WORSHIP_GROUPS.map((group) => ({ group, rows: list.filter((w) => w.group === group && w.show !== "home") })).filter((g) => g.rows.length > 0);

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
