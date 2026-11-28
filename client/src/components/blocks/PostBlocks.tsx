import type { PostBlock } from "@/lib/posts";
import ActivityGallery from "@/components/ActivityGallery";
import { getVideoEmbedUrl } from "@/lib/video-utils";

/**
 * 블록형 본문 렌더러 (사역갤러리 상세). 디자인은 이 파일에서만 정합니다.
 * 나중에 블록형 페이지 타입(4단계)도 이 렌더러를 같이 씁니다. 근거: 3차 결정 5-7
 */
/** 게시글 사진 칸 비율: 대표 이미지 · 단일 이미지 · 여러 장 슬라이드가 같은 높이로 보이게 (2026-11-28 피드백) */
export const POST_IMAGE_FRAME = "aspect-[16/10]";

export default function PostBlocks({ blocks, alt }: { blocks: PostBlock[]; alt: string }) {
  return (
    <>
      {blocks.map((block, i) => {
        switch (block.type) {
          case "text":
            return (
              <div key={i}>
                {block.heading && (
                  <h3 className="font-serif text-xl font-bold text-brand-brown mt-12 mb-4 leading-snug">{block.heading}</h3>
                )}
                {block.body && (
                  <p className="text-base text-brand-brown/75 leading-relaxed mb-8 font-light break-keep whitespace-pre-line">
                    {block.body}
                  </p>
                )}
              </div>
            );
          case "images":
            if (block.urls.length === 0) return null;
            return block.urls.length === 1 ? (
              <div key={i} className={`my-10 overflow-hidden rounded-2xl shadow-sm ${POST_IMAGE_FRAME}`}>
                <img src={block.urls[0]} alt={alt} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
            ) : (
              <div key={i} className="my-10">
                <ActivityGallery photos={block.urls} name={alt} heading={null} viewOriginal frameClassName={POST_IMAGE_FRAME} />
              </div>
            );
          case "youtube": {
            const src = getVideoEmbedUrl({ videoType: "youtube", url: block.url });
            if (!src) return null;
            return (
              <div key={i} className="my-10 overflow-hidden rounded-2xl shadow-sm aspect-video bg-black">
                <iframe
                  src={src}
                  title={alt}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            );
          }
          case "quote":
            return (
              <div key={i} className="bg-brand-cream/30 p-6 sm:p-8 rounded-2xl border border-brand-gold/10 my-12 text-center">
                <p className="font-serif italic text-base sm:text-lg text-brand-brown/80 leading-relaxed mb-2 break-keep whitespace-pre-line">
                  "{block.text}"
                </p>
                {block.source && <span className="text-xs text-brand-gold font-mono tracking-wider">{block.source}</span>}
              </div>
            );
          default:
            return null;
        }
      })}
    </>
  );
}
