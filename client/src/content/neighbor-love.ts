import type { NeighborLoveItem } from "./types";

/* 이웃 사랑 하위 프로그램 (사랑나눔박스, 뮤직아카데미, 행복한대학, 결혼예비학교). 순서가 곧 탭 순서입니다. */
export const neighborLoveItems: NeighborLoveItem[] = [
  {
    title: "사랑나눔박스",
    sub: "하나님 사랑을 성도와 이웃에게 전합니다.",
    target: "지역 사회 내 소외된 이웃 및 독거어르신 가정",
    time: "매주 목요일 오전 10:00",
    location: "교회 본당 로비 사역팀 미팅룸",
    motto: "하나님 사랑을 성도와 이웃에게 전합니다. 영신교회가 동행하는 사랑나눔은 한 사람을 찾아갑니다.",
    desc: "하나님 사랑을 성도와 이웃에게 전합니다. 영신교회가 동행하는 사랑나눔은 한 사람을 찾아갑니다.",
    details: [
      "독거 어르신과 1인 청년세대 섬김: 신정4동 주민센터와 연계하여 연 2회 사랑나눔박스를 만들어 독거 어르신과 1인 청년세대를 섬깁니다.(이웃사랑)",
      "교회내 성도 섬김: 교회내 성도의 어려움을 찾고 도우며 섬깁니다.(성도사랑)",
      "구제사역: 매월 2째주 사랑 나눔 헌금을 통해 구제사역을 멈추지 않고 예수님의 몸된 교회를 사랑합니다.(교회사랑)"
    ],
    image: "/images/mission_01.png",
    alt: "Volunteering donation box and sharing with the local community"
  },
  {
    title: "영신아카데미",
    sub: "Academy",
    target: "다양한 아카데미를 희망하는 전 연령대 성도 및 주민",
    time: "강좌별 상이(하단 신청 링크 참고)",
    location: "강좌별 상이(하단 신청 링크 참고)",
    motto: "새 노래로 그를 노래하며 즐거운 소리로 아름답게 연주할지어다 (시편 33:3)",
    desc: "영신교회는 지역 주민과 성도를 위해 다양한 아카데미와 클래스를 열어 교회와 지역사회의 연결을 지향합니다.",
    details: [
      "뮤직아카데미: - (실용) 드럼, 어쿠스틱기타, 베이스기타, 일렉기타, 건반 등\n- (클래식) 바이올린, 플룻, 클라리넷, 첼로 등",
      "평생교육아카데미: 발성, 제2외국어(영어, 중국어 등), 쿠킹클래스, 교육강좌 등",
      "원데이 클래스: 꽃꽂이, 친환경, 부모교육 등"
    ],
    image: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=2680&auto=format&fit=crop",
    alt: "Violin, instruments and sheets of music representing the academy"
  },
  {
    title: "행복한대학",
    sub: "Happy College for Seniors",
    target: "65세 이상 누구나",
    time: "매주 목요일 오전 10:30 (3~5월 / 9~11월)",
    location: "영신교회 기쁨홀 (지하1층)",
    motto: "늙어도 여전히 결실하며 진액이 풍족하고 빛이 청청하니 (시편 92:14)",
    desc: "65세 이상의 어르신들을 위한 행복한 여정을 위한 교육",
    details: [
      "각종 교육 프로그램: 청춘 합창단, 쿠킹 클래스, 꽃꽂이 등 다양한 교육 프로그램 진행",
      "봄, 가을 야유회: 봄, 가을 각 1회 서울 근교에서 야유회 진행"
    ],
    image: "/images/mission_03.png",
    alt: "Happy senior Asian community laughing and holding tea mugs under warm light",
    photoCategory: "happy-university",
    photos: ["/images/neighbor/happy-university/01.jpg", "/images/neighbor/happy-university/02.jpg", "/images/neighbor/happy-university/03.jpg"],
  },
  {
    title: "결혼예비학교",
    sub: "Marriage Preparation School",
    target: "결혼을 앞둔 예비 신혼부부 및 미혼 청년 커플",
    time: "매학기 (상반기 4-5월, 하반기 10-11월) 토요일 오후 05:00",
    location: "교육관 3층 세미나홀",
    motto: "하나님이 짝지어 주신 것을 사람이 나누지 못할지니라 (마태복음 19:6)",
    desc: "하나님 뜻 안에 있는 행복한 결혼과 가정을 위한 성경적 기반을 토대로 한 교육",
    details: [
      "가정사역 권위자 주관 세미나: MBTI 성격 유형 분석을 바탕으로 남녀의 성향과 심리적 차이를 통찰하고, 대화의 기술 및 건강한 다툼 해결 원칙 습득.",
      "크리스천 가정 재량 재정 관리 특강: 세속적인 지출 가치를 극복하고 십일조와 이웃 구제, 저축과 지극히 상식적인 예산 집행을 설계하는 주님의 재정 청지기 훈련.",
      "커플 전야 서약 세리머니: 서로를 위해 정성껏 써 내려간 고백 편지를 낭독하고 기쁨으로 무릎 꿇으며 프로포즈 반지를 정식 교환하는 감동과 눈물의 패밀리 축제."
    ],
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2670&auto=format&fit=crop",
    alt: "Table setup with warm candlelight in building trust and warmth in relationships"
  }
];

/** 페이지 안내 문구. {title}은 프로그램 이름으로 바뀝니다. */
export const neighborLoveLabels = {
  back: "뒤로 가기",
  home: "메인 화면으로 돌아가기",
  breadcrumb: "사역과양육 > 이웃사랑 >",
  overview: "사역소개",
  schedule: "모임 안내",
  activities: "주요 활동 및 프로그램 안내",
  academyApply: "아카데미 참여 신청",
  applyIntroAcademy: "{title}에 참가(등록)하여 수강생으로 함께 배우실 분은 아래 링크에서 세부 안내를 확인하시고 신청해 주세요.",
  linkLabel: "세부 안내 및 신청 링크",
  academyFormUrl: "https://forms.gle/13j7yMGbBd6Kc6g88",
  openLink: "신청 링크 열기",
};
