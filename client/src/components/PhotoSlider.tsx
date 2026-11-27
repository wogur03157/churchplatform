import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** 활동 사진 슬라이드. 좌우 버튼, 점 표시, 스와이프, 키보드 화살표로 넘깁니다. */
export default function PhotoSlider({ photos, alt, className = "" }: { photos: string[]; alt: string; className?: string }) {
  const [index, setIndex] = useState(0);
  const count = photos.length;

  useEffect(() => setIndex(0), [photos]);

  if (count === 0) return null;
  const go = (next: number) => setIndex((next + count) % count);
  const src = photos[index];

  return (
    <div
      className={`relative w-full aspect-[4/3] overflow-hidden rounded-2xl bg-brand-brown/10 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sage ${className}`}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${alt} 사진`}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(index - 1);
        if (event.key === "ArrowRight") go(index + 1);
      }}
    >
      <motion.div
        key={src}
        className="absolute inset-0"
        initial={{ opacity: 0.4 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        drag={count > 1 ? "x" : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragEnd={(_, info) => {
          if (Math.abs(info.offset.x) < 40 && Math.abs(info.velocity.x) < 400) return;
          go(index + ((Math.abs(info.offset.x) >= 40 ? info.offset.x : info.velocity.x) < 0 ? 1 : -1));
        }}
        style={{ touchAction: "pan-y" }}
      >
        {/* 세로 사진도 잘리지 않도록 흐린 배경 위에 원본 비율로 보여줍니다. */}
        <img src={src} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-60" />
        <img src={src} alt={`${alt} ${index + 1}`} draggable={false} className="relative w-full h-full object-contain" />
      </motion.div>

      {count > 1 && (
        <>
          <button type="button" onClick={() => go(index - 1)} aria-label="이전 사진" className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors cursor-pointer">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label="다음 사진" className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors cursor-pointer">
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
            {photos.map((photo, i) => (
              <button
                key={photo}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${i + 1}번째 사진 보기`}
                aria-current={i === index ? "true" : undefined}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${i === index ? "w-6 bg-white" : "w-1.5 bg-white/55 hover:bg-white/80"}`}
              />
            ))}
          </div>
          <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-black/45 text-white text-xs font-medium">{index + 1} / {count}</span>
        </>
      )}
    </div>
  );
}
