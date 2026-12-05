import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronLeft, FileText, Search, X } from "lucide-react";
import PublicPageLayout from "@/components/PublicPageLayout";
import ChurchNavigation from "@/components/ChurchNavigation";
import { noticesContent } from "@/content/news";
import { usePublicBoard, type PublicPost } from "@/lib/posts";
import { ImageZoomControls, useImageZoom } from "@/components/ImageZoomControls";

const noticeImages = (post: PublicPost) => post.images;
const NOTICE_PAGE_SIZE = 6;


export default function NewsAnnouncements() {
  // DB(어드민 교회소식)에 발행된 글이 있으면 DB, 없으면 정적 샘플. 분류 탭도 DB 게시판 분류를 따릅니다.
  const { posts: NOTICE_POSTS, categories } = usePublicBoard("notice");
  const filters = categories ? ["전체", ...categories] : noticesContent.filters;
  const [noticeFilter, setNoticeFilter] = useState("전체");
  const [noticeSearch, setNoticeSearch] = useState("");
  const [visibleNoticeCount, setVisibleNoticeCount] = useState(NOTICE_PAGE_SIZE);
  const [selectedNoticeId, setSelectedNoticeId] = useState<number | null>(null);
  return (
    <PublicPageLayout>
      <>
        <div className="min-h-screen bg-brand-cream/40 font-sans pb-16">
          {/* Notice Hero Section */}
          <div className="subpage-hero info-hero relative h-[25vh] md:h-[23vh] w-full overflow-hidden">
            <img
              src={noticesContent.hero.image}
              alt={noticesContent.hero.imageAlt}
              className="w-full h-full object-cover brightness-[0.7]"
              /* 좌우는 오른쪽 기준: 좁은 화면(모바일)에서 오른쪽의 종이가 잘리지 않게 (5차 피드백, 2026-12-04) */
              style={{ objectPosition: '100% 87%' }}
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-end">
              <div className="max-w-[var(--content-max)] mx-auto w-full px-6 pb-6 md:pb-8 flex justify-between items-end">
                <div className="text-left">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#E4C59E] text-brand-brown text-sm font-bold tracking-wider mb-2">
                    {noticesContent.hero.eyebrow}
                  </span>
                  <h1 className="text-3xl-compact md:text-5xl font-serif text-white font-bold leading-tight mb-2"><span className="subpage-title-mobile">{noticesContent.hero.title}</span><span className="subpage-title-desktop">{noticesContent.hero.titleDesktop}</span></h1>
                  <p className="hidden md:block text-white/80 text-base md:text-lg font-light max-w-[var(--reading-max)] mt-1 leading-relaxed">
                    {noticesContent.hero.description}
                  </p>
                </div>
                <button
                  onClick={() => { window.location.href='/'; }}
                  className="md:hidden flex items-center gap-1 text-white/90 hover:text-white text-sm font-medium shrink-0 mb-1 pb-1 border-b border-white/20 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span>뒤로 가기</span>
                </button>
              </div>
            </div>
          </div>

          <div className="max-w-[var(--content-max)] mx-auto px-6 mt-8">
            {/* Filter and Search header Bar */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
              {/* Category selector */}
              <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                {filters.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setNoticeFilter(cat)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${noticeFilter===cat
                        ? 'bg-brand-sage/25 text-brand-brown ring-1 ring-brand-sage/40'
                        :'bg-brand-sage/10 text-brand-brown/70 hover:bg-brand-sage/20'
                      }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search bar */}
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-brand-brown/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="제목이나 소식 검색..."
                  value={noticeSearch}
                  onChange={(e) => setNoticeSearch(e.target.value)}
                  className="w-full text-sm pl-9 pr-4 py-2 border border-brand-gold/25 focus:border-brand-sage rounded-full outline-none bg-brand-cream/10 text-brand-brown transition-colors"
                />
                {noticeSearch&&(
                  <button
                    onClick={() => setNoticeSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-brand-brown/40 hover:text-brand-brown"
                  >
                    초기화
                  </button>
                )}
              </div>
            </div>

            {/* Gallery list for Bulletins / Posters */}
            {(() => {
              const filtered=NOTICE_POSTS.filter(notice => {
                const matchesSearch=notice.title.toLowerCase().includes(noticeSearch.toLowerCase())||
                  notice.desc.toLowerCase().includes(noticeSearch.toLowerCase());
                if(noticeFilter==='전체') return matchesSearch;
                return notice.category===noticeFilter&&matchesSearch;
              });

              if(filtered.length===0) {
                return (
                  <div className="bg-white p-12 rounded-3xl border border-brand-gold/15 mt-8 text-center text-brand-brown/50">
                    <FileText className="w-10 h-10 text-brand-gold/30 mx-auto mb-2" />
                    <p className="text-base font-medium">검색 결과에 맞는 교회소식이 없습니다.</p>
                    <p className="text-sm text-brand-brown/40 mt-1">다른 검색어를 입력해 보시거나 필터를 변경해 보세요.</p>
                  </div>
                );
              }

              return (
                <div className="flex flex-col gap-10 mt-8">
                  <div className="notice-card-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                    {filtered.slice(0, visibleNoticeCount).map((item) => (
                      <motion.div
                        layout
                        initial={{ opacity: 0,y: 10 }}
                        animate={{ opacity: 1,y: 0 }}
                        key={item.id}
                        className="bg-white rounded-3xl overflow-hidden border border-brand-gold/15 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col text-left"
                      >
                        {/* Card Image(포스터): 클릭하면 모달 (4차 피드백: 새 창 대신 모달) */}
                        <button
                          type="button"
                          onClick={() => setSelectedNoticeId(item.id)}
                          aria-label={`${item.title} 크게 보기`}
                          className="relative h-48 w-full overflow-hidden bg-brand-cream/20 cursor-zoom-in"
                        >
                          <img
                            src={noticeImages(item)[0]}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-3 left-3 flex gap-1">
                            <span className={`px-2 py-1 text-2xs font-bold rounded-lg text-white ${item.category==='주보'? 'bg-brand-sage':'bg-brand-gold'
                              }`}>
                              {item.category}
                            </span>
                            <span className="bg-black/40 backdrop-blur-md px-2 py-1 text-2xs font-medium text-white rounded-lg">
                              {item.date}
                            </span>
                          </div>
                        </button>

                        {/* Card Body: 클릭하면 팝업 */}
                        <button
                          type="button"
                          onClick={() => setSelectedNoticeId(item.id)}
                          className="p-5 pb-6 text-left cursor-pointer flex-1"
                        >
                          <h3 className="board-card-title font-serif font-bold text-brand-brown leading-snug line-clamp-2 hover:text-brand-sage transition-colors">
                            {item.title}
                          </h3>
                        </button>
                      </motion.div>
                    ))}
                  </div>
                  {/* Load More Button */}
                  {filtered.length > visibleNoticeCount && (
                    <div className="flex justify-center mt-2">
                      <button
                        type="button"
                        onClick={() => setVisibleNoticeCount((prev) => prev + NOTICE_PAGE_SIZE)}
                        className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-white border border-brand-gold/20 hover:border-brand-sage hover:bg-brand-sage/5 text-brand-brown hover:text-brand-sage text-sm font-medium transition-all cursor-pointer shadow-sm"
                      >
                        교회소식 더보기 <ChevronDown className="w-4 h-4 animate-bounce" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Modal overlay for detailed Notice view */}
          {(() => {
            const currentItem = selectedNoticeId !== null ? NOTICE_POSTS.find((n) => n.id === selectedNoticeId) : undefined;
            return currentItem ? <NoticeModal key={currentItem.id} item={currentItem} onClose={() => setSelectedNoticeId(null)} /> : null;
          })()}
        </div>
      </>
    </PublicPageLayout>
  );
}

/**
 * 교회소식 상세 모달: 화면 가로를 넓게 쓰고, 오른쪽 아래 +/-로 바로 확대합니다.
 * 근거: 2026-11-28 4차 피드백 (새 창 안 함, 모달 가로 확대, 확대/축소, 포스터도 모달)
 */
function NoticeModal({ item, onClose }: { item: PublicPost; onClose: () => void }) {
  const zoomState = useImageZoom();
  const { zoom } = zoomState;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 md:p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        onClick={(event) => event.stopPropagation()}
        className="bg-brand-cream w-full max-w-[min(96vw,90rem)] rounded-2xl overflow-hidden border border-brand-gold/25 shadow-2xl relative text-left h-[94vh] flex flex-col"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-brand-gold/15 bg-white">
          <div className="min-w-0">
            <span className="inline-block px-2.5 py-1 bg-brand-sage text-white text-2xs font-bold rounded mb-1">{item.category}</span>
            <h2 className="notice-modal-title font-serif font-normal text-brand-brown leading-normal">{item.title}</h2>
            <p className="text-brand-brown/50 text-xs mt-1 font-mono">발행일자: {item.date}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="닫기"
            className="shrink-0 p-2 bg-black/60 hover:bg-black/80 rounded-full text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 이미지 여러 장을 세로로 배치. 확대하면 가로로도 스크롤됩니다 */}
        <div className="overflow-auto overscroll-contain min-h-0 flex-1 p-3 md:p-6">
          <div className="mx-auto space-y-4" style={{ width: `calc(min(100%, 64rem) * ${zoom / 100})` }}>
            {noticeImages(item).map((src, index) => (
              <img
                key={src + index}
                src={src}
                alt={`${item.title} ${index + 1}`}
                className="block w-full h-auto rounded-lg shadow-sm"
                referrerPolicy="no-referrer"
              />
            ))}
          </div>
        </div>
        <ImageZoomControls {...zoomState} className="absolute bottom-4 right-4" />
      </motion.div>
    </div>
  );
}
