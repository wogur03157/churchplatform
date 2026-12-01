/**
 * 온라인 독서모임 > 주제별 도서 추천 (모달 탭).
 * 근거: 2026-11-28 4차 피드백 담임목사님 요청 1안 (기존 모달 + 탭으로 카테고리 구분)
 * ※ 도서 목록은 화면 확인용 예시입니다. 목사님께 받은 목록으로 이 파일만 바꾸면 됩니다.
 */
export type ReadingGuideBook = { title: string; author: string; note: string };
export type ReadingGuideCategory = {
  key: string;
  label: string;
  /** 탭 아래 한 줄 안내 */
  guide: string;
  /** 글자 표지 색 */
  cover: string;
  accent: string;
  books: ReadingGuideBook[];
};

export const readingGuide: { title: string; subtitle: string; categories: ReadingGuideCategory[] } = {
  title: "주제별 도서 추천",
  subtitle: "삶의 자리에 맞춰 함께 읽어 볼 책을 소개합니다.",
  categories: [
    {
      key: "marriage-family",
      label: "결혼/가정",
      guide: "복음 안에서 부부와 가정을 새롭게 바라보도록 돕는 책들입니다.",
      cover: "#7C5E4E",
      accent: "#F0DDB8",
      books: [
        { title: "결혼을 말하다", author: "팀 켈러, 캐시 켈러", note: "복음의 눈으로 결혼의 의미와 부부의 사랑을 다시 봅니다." },
        { title: "5가지 사랑의 언어", author: "게리 채프먼", note: "서로 다른 사랑의 표현을 이해하며 관계를 세워 갑니다." },
        { title: "마음을 다루면 자녀의 미래가 달라진다", author: "테드 트립", note: "행동보다 마음을 향하는 성경적 자녀 양육을 배웁니다." },
      ],
    },
    {
      key: "work-career",
      label: "직업/진로",
      guide: "일터와 진로의 고민을 하나님의 부르심 안에서 정리해 봅니다.",
      cover: "#5E6B5A",
      accent: "#EBD9B0",
      books: [
        { title: "일과 영성", author: "팀 켈러", note: "모든 일이 하나님을 섬기는 자리가 될 수 있음을 발견합니다." },
        { title: "소명", author: "오스 기니스", note: "인생의 방향을 하나님의 부르심에서 찾도록 돕습니다." },
      ],
    },
    {
      key: "devotion",
      label: "경건생활",
      guide: "기도와 영적 훈련으로 매일 하나님과 동행하는 삶을 세웁니다.",
      cover: "#69725A",
      accent: "#E7D2A5",
      books: [
        { title: "기도", author: "팀 켈러", note: "하나님과 깊이 교제하는 기도의 의미와 방법을 안내합니다." },
        { title: "영적 훈련과 성장", author: "리처드 포스터", note: "기도·묵상·금식 등 전통적인 영적 훈련을 소개합니다." },
        { title: "하나님을 아는 지식", author: "J. I. 패커", note: "하나님을 아는 것이 신앙의 중심임을 일깨워 주는 고전입니다." },
      ],
    },
    {
      key: "bible",
      label: "성경/말씀",
      guide: "성경을 바르게 읽고 삶에 적용하는 길잡이가 되는 책들입니다.",
      cover: "#4F5D6B",
      accent: "#E3D6B8",
      books: [
        { title: "성경을 어떻게 읽을 것인가", author: "고든 피, 더글러스 스튜어트", note: "성경의 장르별 읽기 방법을 쉽게 정리한 입문서입니다." },
        { title: "하나님의 이름은,", author: "김상호", note: "삶에 찾아온 열 개의 하나님의 이름을 말씀과 함께 묵상합니다." },
      ],
    },
  ],
};
