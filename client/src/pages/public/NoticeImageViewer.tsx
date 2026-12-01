import { useEffect } from "react";
import { useParams } from "wouter";
import { usePublicBoard } from "@/lib/posts";
import { ImageZoomControls, useImageZoom } from "@/components/ImageZoomControls";

/** (직접 링크용) 교회소식 이미지를 한 화면에서 이미지만 보여줍니다. 여러 장은 세로로 이어지고, +/- 버튼으로 확대합니다. */
export default function NoticeImageViewer() {
  const { id } = useParams<{ id: string }>();
  const { posts, isLoading } = usePublicBoard("notice");
  const post = posts.find((item) => item.id === Number(id));
  const zoomState = useImageZoom();
  const { zoom } = zoomState;

  useEffect(() => {
    if (post) document.title = post.title;
  }, [post]);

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

      <ImageZoomControls {...zoomState} className="fixed bottom-6 right-6" />
    </div>
  );
}
