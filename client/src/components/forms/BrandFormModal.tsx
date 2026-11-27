import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, X } from "lucide-react";

/**
 * 공개 화면 공통 폼 모달 (기도의 집 디자인 기준).
 * 기도 요청·팝업 신청서가 같이 씁니다. 디자인을 바꿀 때는 이 파일만 고치면 됩니다.
 * 근거: 3차 결정 5-2
 */
export const brandLabelClass = "text-xs font-semibold text-brand-brown/70 block";
export const brandInputClass =
  "w-full bg-white border border-brand-gold/20 rounded-2xl px-4 py-3 text-sm text-brand-brown focus:outline-none focus:border-brand-sage focus:ring-1 focus:ring-brand-sage/20 transition-all placeholder:text-brand-brown/30";
export const brandSubmitClass =
  "w-full py-3.5 bg-brand-brown hover:bg-brand-sage text-white rounded-2xl text-sm font-semibold transition-all shadow-lg hover:-translate-y-0.5 active:translate-y-0 mt-2 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-wait disabled:hover:translate-y-0";

export function BrandFormModal({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-brown/65 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-brand-cream w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-brand-gold/20 flex flex-col max-h-[90vh] z-10"
          >
            <div className="p-6 pb-4 border-b border-brand-gold/10 flex items-center justify-between bg-white">
              <div>
                <h3 className="font-serif text-xl md:text-2xl font-bold text-brand-brown">{title}</h3>
                {subtitle && <p className="text-xs text-brand-brown/50">{subtitle}</p>}
              </div>
              <button
                type="button"
                aria-label="닫기"
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-brand-cream flex items-center justify-center text-brand-brown hover:bg-brand-sage hover:text-white transition-all shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function BrandFormSuccess({
  title,
  message,
  onClose,
}: {
  title: string;
  message: string;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center py-12 px-4 flex flex-col items-center"
    >
      <div className="w-16 h-16 bg-brand-sage/10 text-brand-sage rounded-full flex items-center justify-center mb-6">
        <Heart className="w-8 h-8 fill-brand-sage text-brand-sage" />
      </div>
      <h4 className="font-serif text-2xl font-bold text-brand-brown mb-3">{title}</h4>
      <p className="text-brand-brown/70 text-sm leading-relaxed max-w-xs mx-auto mb-8">{message}</p>
      <button
        type="button"
        onClick={onClose}
        className="bg-brand-brown text-white hover:bg-brand-sage px-8 py-3 rounded-full text-sm font-medium transition-all shadow-lg active:scale-95"
      >
        닫기
      </button>
    </motion.div>
  );
}

export function BrandFormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
      {message}
    </p>
  );
}
