/**
 * 플로팅 버튼 목록 (홈·서브페이지 공통)
 *
 * 문구·순서·숨김은 이 배열만 고치면 됩니다.
 * 나중에 어드민으로 옮길 때는 이 배열을 site_config JSON에서 읽도록 바꿉니다.
 * - icon: FloatingHelp의 FLOATING_ICONS 목록 중 하나
 * - tone: index.css의 .floating-help-{tone} 색상
 * - action: link(페이지 이동) | prayer(기도 요청 모달) | top(맨 위로)
 */
export type FloatingIcon = "cross" | "user-plus" | "message" | "arrow-up";
export type FloatingAction =
  | { type: "link"; href: string }
  | { type: "prayer" }
  | { type: "top" };

export type FloatingButton = {
  id: string;
  label: string;
  icon: FloatingIcon;
  tone: "jesus" | "welcome" | "prayer" | "top";
  action: FloatingAction;
  hidden?: boolean;
};

export const FLOATING_BUTTONS: FloatingButton[] = [
  { id: "jesus", label: "예수님은 누구시죠?", icon: "cross", tone: "jesus", action: { type: "link", href: "/jesus" } },
  { id: "welcome", label: "새로 오셨다면?", icon: "user-plus", tone: "welcome", action: { type: "link", href: "/community/new-member" } },
  { id: "prayer", label: "고민이 있나요?", icon: "message", tone: "prayer", action: { type: "prayer" } },
  { id: "top", label: "맨 위로 올라가기", icon: "arrow-up", tone: "top", action: { type: "top" } },
];
