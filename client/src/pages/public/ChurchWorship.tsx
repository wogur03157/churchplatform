import { Fragment } from "react";
import PublicPageLayout from "@/components/PublicPageLayout";
import ChurchNavigation from "@/components/ChurchNavigation";
import { ChevronLeft } from "lucide-react";
import { worshipContent } from "@/content/worship";
import { useChurchInfo, worshipTableGroups } from "@/lib/churchInfo";

/**
 * 예배안내 표 (구분 · 예배 · 시간 · 장소). 값은 어드민 > 교회 정보 수정 > 예배시간.
 * 근거: 2026-11-28 4차 피드백 (시광교회 홈페이지 하단 표 참고, 어드민 정보와 연결)
 * PC·태블릿: 구분 칸을 세로로 합침 / 휴대폰: 구분을 줄 제목으로 두고 3칸
 */
function WorshipTable() {
  const groups = worshipTableGroups(useChurchInfo().worshipTimes);
  return (
    <div className="bg-white rounded-[2rem] border border-brand-gold/15 shadow-sm px-4 py-2 md:px-8 md:py-4 text-left">
      <table className="w-full font-sans text-brand-brown border-collapse">
        <caption className="sr-only">예배 시간 및 장소</caption>
        <thead>
          <tr className="border-b border-brand-gold/25 text-sm md:text-base text-brand-brown/60">
            <th scope="col" className="hidden md:table-cell py-4 pr-4 font-medium text-left w-[18%]">구분</th>
            <th scope="col" className="py-4 pr-3 md:pr-4 font-medium text-left">예배</th>
            <th scope="col" className="py-4 pr-3 md:pr-4 font-medium text-left">시간</th>
            <th scope="col" className="py-4 font-medium text-left">장소</th>
          </tr>
        </thead>
        <tbody>
          {groups.map(({ group, rows }) => (
            <Fragment key={group}>
              <tr className="md:hidden border-b border-brand-gold/10">
                <th scope="rowgroup" colSpan={3} className="pt-5 pb-2 text-left text-sm font-bold text-brand-sage">{group}</th>
              </tr>
              {rows.map((w, i) => (
                <tr key={`${group}-${i}`} className={i === rows.length - 1 ? "border-b border-brand-gold/25 last:border-b-0" : "md:border-b-0 border-b border-brand-gold/10"}>
                  {i === 0 && (
                    <th scope="rowgroup" rowSpan={rows.length} className="hidden md:table-cell py-4 pr-4 align-top text-left text-base md:text-lg font-bold text-brand-brown">
                      {group}
                    </th>
                  )}
                  <td className={`py-3 md:py-2 pr-3 md:pr-4 text-sm md:text-lg ${i === 0 ? "md:pt-4" : ""} ${i === rows.length - 1 ? "md:pb-4" : ""}`}>{w.name}</td>
                  <td className={`py-3 md:py-2 pr-3 md:pr-4 text-sm md:text-lg whitespace-nowrap text-brand-brown/85 ${i === 0 ? "md:pt-4" : ""} ${i === rows.length - 1 ? "md:pb-4" : ""}`}>{w.time}</td>
                  <td className={`py-3 md:py-2 text-sm md:text-lg text-brand-brown/85 ${i === 0 ? "md:pt-4" : ""} ${i === rows.length - 1 ? "md:pb-4" : ""}`}>{w.place}</td>
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ChurchWorship() {
  const { hero } = worshipContent;

  return (
    <PublicPageLayout>
      <div className="worship-guide-page min-h-screen bg-brand-cream/40 font-sans pb-16">
        {/* Hero Section Container */}
        <div className="subpage-hero info-hero relative h-[45vh] md:h-[30vh] w-full overflow-hidden">
          <img src={hero.image} alt={hero.imageAlt} className="w-full h-full object-cover brightness-[0.7]" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-end">
            <div className="max-w-[var(--content-max)] mx-auto w-full px-6 pb-8 md:pb-12 flex justify-between items-end">
              <div className="text-left">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-brand-gold text-brand-brown text-xs font-bold tracking-wider mb-2 font-sans">
                  {hero.eyebrow}
                </span>
                <h1 className="text-3xl-compact md:text-5xl font-serif text-white font-bold leading-tight mb-2">
                  <span className="subpage-title-mobile">{hero.title}</span>
                  <span className="subpage-title-desktop">{hero.titleDesktop}</span>
                </h1>
                <p className="hidden md:block text-white/85 text-sm md:text-base font-light max-w-[var(--reading-max)] leading-relaxed w-full">
                  {hero.description}
                </p>
              </div>
              <button
                onClick={() => { window.location.href = "/"; }}
                className="md:hidden flex items-center gap-1 text-white/90 hover:text-white text-sm font-medium shrink-0 mb-1 pb-1 border-b border-white/20 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>뒤로 가기</span>
              </button>
            </div>
          </div>
        </div>

        {/* Subpage Contents Grid */}
        <div className="max-w-[var(--content-max)] mx-auto px-6 mt-10 md:mt-12">
          {/* Back button and Breadcrumb */}
          <div className="hidden md:flex mb-6 md:mb-6 flex-wrap items-center justify-between gap-x-4 gap-y-1.5 md:gap-4">
            <button
              onClick={() => { window.location.href = "/"; }}
              className="text-brand-sage hover:text-brand-brown text-sm font-medium inline-flex items-center gap-1 cursor-pointer overflow-hidden leading-none border-none bg-transparent py-1 px-0"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span>메인 화면으로 돌아가기</span>
            </button>

            <div className="text-sm text-brand-brown/50 font-medium font-sans">
              교회소개 &gt; <span className="text-brand-sage">예배안내</span>
            </div>
          </div>

          {/* Layout Grid */}
          <div className="grid grid-cols-1 gap-[var(--subpage-section-gap)] items-start">
            <div className="w-full min-w-0 space-y-6">
              <div className="text-left">
                <ChurchNavigation activePage="예배안내" />
              </div>
            </div>

            {/* Right Column: Worship Schedules */}
            <div className="w-full min-w-0">
              <WorshipTable />
            </div>
          </div>
        </div>
      </div>
    </PublicPageLayout>
  );
}
