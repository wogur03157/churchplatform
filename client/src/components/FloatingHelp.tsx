import { useLayoutEffect, useRef } from "react";
import { ArrowUp, Cross, MessageSquare, UserPlus } from "lucide-react";
import { useLocation } from "wouter";
import { FLOATING_BUTTONS, type FloatingAction, type FloatingIcon } from "@/content/floating";

const FLOATING_ICONS: Record<FloatingIcon, typeof Cross> = {
  cross: Cross,
  "user-plus": UserPlus,
  message: MessageSquare,
  "arrow-up": ArrowUp,
};

export default function FloatingHelp({
  onPrayerRequest,
}: {
  onPrayerRequest: () => void;
}) {
  const floatingHelpRef = useRef<HTMLElement>(null);
  const [, navigate] = useLocation();

  useLayoutEffect(() => {
    const labels =
      floatingHelpRef.current?.querySelectorAll<HTMLElement>(
        ".floating-help-button span"
      );
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        (entry.target.parentElement as HTMLElement)?.style.setProperty(
          "--expanded-width",
          `${Math.ceil(entry.contentRect.width) + 32}px`
        );
      }
    });
    labels?.forEach((label) => observer.observe(label));
    return () => observer.disconnect();
  }, []);

  const handleAction = (action: FloatingAction) => {
    if (action.type === "link") navigate(action.href);
    else if (action.type === "prayer") onPrayerRequest();
    else
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  };

  return (
    <nav
      ref={floatingHelpRef}
      className="floating-help"
      aria-label="신앙과 새가족 빠른 안내"
    >
      {FLOATING_BUTTONS.filter((b) => !b.hidden).map((b) => {
        const Icon = FLOATING_ICONS[b.icon];
        return (
          <button
            key={b.id}
            type="button"
            className={`floating-help-button floating-help-${b.tone}`}
            aria-label={b.label}
            onClick={() => handleAction(b.action)}
          >
            <Icon size={22} aria-hidden="true" />
            <span>{b.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
