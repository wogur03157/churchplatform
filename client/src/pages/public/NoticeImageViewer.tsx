import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { usePublicBoard } from "@/lib/posts";

const ZOOM_MIN = 50;
const ZOOM_MAX = 300;
const ZOOM_STEP = 25;

/** 교회소식 이미지를 새 창에서 이미지만 보여줍니다. 여러 장은 세로로 이어지고, +/- 버튼으로 확대합니다. */
export default function NoticeImageViewer() {
  const { id } = useParams<{ id: string }>();
  const { posts, isLoading } = usePublicBoard("notice");
  const post = posts.find((item) => item.id === Number(id));
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    if (post) document.title = post.title;
  }, [post]);

  const zoomIn = () => setZoom((value) => Math.min(ZOOM_MAX, value + ZOOM_STEP));
  const zoomOut = () => setZoom((value) => Math.max(ZOOM_MIN, value - ZOOM_STEP));

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "+" || event.key === "=") zoomIn();
      if (event.key === "-") zoomOut();
      if (event.key === "0") setZoom(100);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!post) {
    if (isLoading) return <div className="min-h-screen bg-neutral-900" />;
    return <div className="min-h-screen bg-neutral-900 text-white/60 flex items-center justify-center font-sans">이미지를 찾을 수 없습니다.</div>;
  }

  return (
    <div className="min-h-screen bg-neutral-900 font-sans">
      <div className="overflow-x-auto py-6 px-4">
        <div className="mx-auto space-y-4" style={{ width: `calc(min(100vw - 2rem, 56rem) * ${zoom / 100})` }}>
          {post.images.map((src, index) => (
            <img key={src + index} src={src} alt={`${post.title} ${index + 1}`} className="block w-full h-auto" referrerPolicy="no-referrer" />
          ))}
        </div>
      </div>

      <div className="fixed bottom-6 right-6 flex items-center gap-1 rounded-full bg-black/75 backdrop-blur p-1.5 shadow-lg text-white">
        <button type="button" onClick={zoomOut} disabled={zoom <= ZOOM_MIN} aria-label="축소" className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 disabled:opacity-30 cursor-pointer disabled:cursor-default">
          <Minus className="w-5 h-5" />
        </button>
        <button type="button" onClick={() => setZoom(100)} aria-label="원래 크기" className="min-w-[4rem] h-10 px-2 rounded-full flex items-center justify-center gap-1 text-sm font-semibold hover:bg-white/15 cursor-pointer">
          {zoom === 100 ? `${zoom}%` : <><RotateCcw className="w-3.5 h-3.5" />{zoom}%</>}
        </button>
        <button type="button" onClick={zoomIn} disabled={zoom >= ZOOM_MAX} aria-label="확대" className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 disabled:opacity-30 cursor-pointer disabled:cursor-default">
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
