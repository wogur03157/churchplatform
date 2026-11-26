import type { WorshipContent } from "./types";

export const worshipContent: WorshipContent = {
  hero: {
    image: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?q=80&w=2640&auto=format&fit=crop",
    imageAlt: "예배당 내부와 촛불 조명, 성스럽고 차분한 분위기",
    eyebrow: "WORSHIP GUIDE",
    title: "예배 안내",
    titleDesktop: "예배안내",
    description: "영신교회는 언제나 열려있습니다. 기쁨과 은총이 넘치는 주님의 성전으로 여러분을 초대합니다.",
  },
  sunday: {
    title: "주일 예배",
    icon: "book",
    tone: "sage",
    location: "교회2층 본당",
    rows: [
      { badge: "1부 예배", badgeTone: "sage", title: "", timeShort: "오전 09:20", timeLong: "오전 09:20" },
      { badge: "2부 예배", badgeTone: "gold", title: "", timeShort: "오전 11:20", timeLong: "오전 11:20" },
      { badge: "청년부 예배", badgeTone: "sage", title: "", timeShort: "오후 02:00", timeLong: "오후 02:00" },
    ],
  },
  nextGen: {
    title: "다음세대",
    icon: "book",
    tone: "gold",
    location: "각 교육부실",
    rows: [
      { badge: "유아부", badgeTone: "sage", title: "3층 유아부실", timeShort: "오전 11:30", timeLong: "오전 11:30" },
      { badge: "유치부", badgeTone: "gold", title: "1층 푸른풀밭", timeShort: "오전 11:30", timeLong: "오전 11:30" },
      { badge: "초등부", badgeTone: "sage", title: "1층 쉴만한물가", timeShort: "오전 11:30", timeLong: "오전 11:30" },
      { badge: "청소년부SFC", badgeTone: "gold", title: "B1층 기쁨홀", timeShort: "오전 11:30", timeLong: "오전 11:30" },
    ],
  },
  weekday: {
    title: "주중 예배",
    icon: "book",
    tone: "brown",
    location: "교회2층 본당",
    rows: [
      { badge: "수요성경대학", title: "", timeShort: "수 오후 07:30", timeLong: "수요일 오후 07:30" },
      { badge: "금요기도집회", title: "", timeShort: "금 오후 08:30", timeLong: "금요일 오후 08:30" },
    ],
  },
};
