import { useCallback, useEffect, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";

/**
 * 이미지 확대/축소 (교회소식 모달·이미지 보기 공용). +/- 버튼, 키보드 + - 0.
 * 근거: 2026-11-28 4차 피드백 (교회소식 모달에서 바로 확대)
 */
export const ZOOM_MIN = 50;
export const ZOOM_MAX = 300;
const ZOOM_STEP = 25;

export function useImageZoom(enabled = true) {
  const [zoom, setZoom] = useState(100);
  const zoomIn = useCallback(() => setZoom((v) => Math.min(ZOOM_MAX, v + ZOOM_STEP)), []);
  const zoomOut = useCallback(() => setZoom((v) => Math.max(ZOOM_MIN, v - ZOOM_STEP)), []);
  const reset = useCallback(() => setZoom(100), []);

  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "+" || event.key === "=") zoomIn();
      if (event.key === "-") zoomOut();
      if (event.key === "0") reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, zoomIn, zoomOut, reset]);

  return { zoom, zoomIn, zoomOut, reset };
}

export function ImageZoomControls({
  zoom,
  zoomIn,
  zoomOut,
  reset,
  className = "",
}: ReturnType<typeof useImageZoom> & { className?: string }) {
  return (
    <div className={`flex items-center gap-1 rounded-full bg-black/75 backdrop-blur p-1.5 shadow-lg text-white ${className}`}>
      <button type="button" onClick={zoomOut} disabled={zoom <= ZOOM_MIN} aria-label="축소" className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 disabled:opacity-30 cursor-pointer disabled:cursor-default">
        <Minus className="w-5 h-5" />
      </button>
      <button type="button" onClick={reset} aria-label="원래 크기" className="min-w-[4rem] h-10 px-2 rounded-full flex items-center justify-center gap-1 text-sm font-semibold hover:bg-white/15 cursor-pointer">
        {zoom === 100 ? `${zoom}%` : <><RotateCcw className="w-3.5 h-3.5" />{zoom}%</>}
      </button>
      <button type="button" onClick={zoomIn} disabled={zoom >= ZOOM_MAX} aria-label="확대" className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 disabled:opacity-30 cursor-pointer disabled:cursor-default">
        <Plus className="w-5 h-5" />
      </button>
    </div>
  );
}
