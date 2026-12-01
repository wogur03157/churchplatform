import { useState } from "react";
import { BookOpen } from "lucide-react";
import { BrandFormModal } from "@/components/forms/BrandFormModal";
import { readingGuide } from "@/content/reading-guide";

/**
 * 온라인 독서모임 "주제별 도서 추천" 모달.
 * 겉모양은 공통 모달(BrandFormModal) 그대로, 안쪽은 탭(카테고리) + 도서 목록.
 * 도서 카드는 새가족안내 추천도서의 글자 표지 디자인을 작게 따랐습니다.
 * 근거: 2026-11-28 4차 피드백 담임목사님 요청 1안
 */
export default function ReadingGuideModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { title, subtitle, categories } = readingGuide;
  const [active, setActive] = useState(0);
  const category = categories[active];

  return (
    <BrandFormModal open={open} onClose={onClose} title={title} subtitle={subtitle}>
      <div role="tablist" aria-label="도서 주제" className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
        {categories.map((c, idx) => (
          <button
            key={c.key}
            type="button"
            role="tab"
            id={`reading-tab-${c.key}`}
            aria-selected={idx === active}
            aria-controls={`reading-panel-${c.key}`}
            onClick={() => setActive(idx)}
            className={`py-2 px-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border cursor-pointer ${
              idx === active
                ? "bg-brand-sage text-white border-brand-sage shadow-sm font-semibold"
                : "bg-white text-brand-brown border-brand-gold/15 hover:border-brand-sage"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`reading-panel-${category.key}`} aria-labelledby={`reading-tab-${category.key}`}>
        <p className="text-sm text-brand-brown/70 leading-relaxed mb-4 break-keep">{category.guide}</p>
        <ul className="space-y-3">
          {category.books.map((book) => (
            <li key={book.title} className="flex gap-4 items-center bg-white border border-brand-gold/15 rounded-2xl p-3 pr-4">
              <div
                aria-hidden="true"
                className="relative w-14 aspect-[2/3] rounded-r-md rounded-l-sm shrink-0 shadow-[6px_8px_14px_rgba(0,0,0,0.18)] overflow-hidden"
                style={{ backgroundColor: category.cover, color: category.accent }}
              >
                <div className="absolute inset-y-0 left-0 w-1.5 bg-black/15 border-r border-white/10" />
                <BookOpen className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 opacity-80" />
              </div>
              <div className="min-w-0 text-left">
                <p className="font-serif text-base font-bold text-brand-brown leading-snug break-keep">{book.title}</p>
                <p className="text-xs text-brand-brown/50 mt-0.5">{book.author}</p>
                <p className="text-xs sm:text-sm text-brand-brown/75 leading-relaxed mt-1.5 break-keep">{book.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </BrandFormModal>
  );
}
