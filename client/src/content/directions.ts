import type { DirectionsContent } from "./types";

export const directionsContent: DirectionsContent = {
  hero: {
    image: "https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2640&auto=format&fit=crop",
    imageAlt: "지도로 표현한 듯한 따스하고 길을 찾는 아늑한 가로수길 풍경",
    eyebrow: "LOCATION & DIRECTIONS",
    title: "오시는 길",
    titleDesktop: "오시는길",
    description: "지역 주민과 성도님 누구나 편안하게 방문하실 수 있도록 자세히 안내합니다.",
  },
  contact: {
    title: "교회사무실 연락처",
    body: "방문 및 차량 등록, 장소 대여 안내 등 상세 내용은 교회사무실로 연락 주시기 바랍니다.",
  },
  transit: {
    title: "교통 및 주차 안내",
    items: [
      { icon: "train", title: "대중교통 안내", body: "지하철 5호선 목동역 7,8번 출구 도보 5분" },
      // 4차 피드백: 버스 번호 추가. 교회에서 가까운 정류장 3곳 기준, 정류장은 사용자 지정 (나무위키 목동역·신서고등학교 문서 2026-11 판, 실제 운행은 바뀔 수 있음). 위 정류장에 이미 있는 번호는 다음 정류장에서 뺐습니다
      {
        icon: "bus",
        title: "버스 안내",
        body: "[목동역7번출구·진명여고]\n간선 603, 654 · 지선 5012, 6614, 6617, 6620, 6623, 6625, 6638 · 경기 200\n[목동역8번출구·목동오거리]\n간선 602, 640 · 지선 6211, 6715 · 경기 98 · 심야 N62, N64\n[신서고등학교·영상고등학교입구]\n지선 5630",
      },
      { icon: "car", title: "주차 안내", body: "신정4동 신서공영주차장 주차 후 교회사무실에서 주차권 수령" },
    ],
    tip: "💡 상세 주소와 지도는 교회위치 지도 영역에서 확인하실 수 있습니다.",
  },
  mapTitle: "교회위치",
};
