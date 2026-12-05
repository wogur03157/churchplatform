import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFormTypes } from "@/lib/formTypes";
import { ChevronRight, ClipboardList, GalleryHorizontal, Globe, Image, Newspaper, Video } from "lucide-react";

/* 대시보드 (2026-12-04 결정): 이번 주 기준은 주일(일)~토. 카드 4개 + 최근 신청 5건 + 시작하기 안내 */

type Submission = { id: number; formType: string | null; fieldData: Record<string, string>; submittedAt: string };
type Post = { id: number; title: string; postDate: string; status: "published" | "draft" };
type VideoRow = { id: number; title: string; sermonDate: string | null; status: "published" | "draft" };

const pad = (n: number) => String(n).padStart(2, "0");
const toYmd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** 이번 주 일요일 0시 (로컬 시간) */
function weekStart() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
}

/** "2026-12-01" → "12월 1일 (화)" */
function formatYmd(ymd: string | null | undefined) {
  if (!ymd) return null;
  const [y, m, d] = ymd.slice(0, 10).split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return `${m}월 ${d}일 (${"일월화수목금토"[date.getDay()]})`;
}

function latest(dates: (string | null | undefined)[]) {
  return dates.filter((d): d is string => !!d).sort().at(-1) ?? null;
}

export default function Home() {
  const [, navigate] = useLocation();
  const { data: submissions = [] } = useQuery({ queryKey: ["form-submissions", ""], queryFn: () => api.get<Submission[]>("/form-submissions") });
  const { data: formTypes = [] } = useFormTypes();
  const { data: notices = [] } = useQuery({ queryKey: ["admin-posts", "notice"], queryFn: () => api.get<Post[]>("/admin/posts?board=notice") });
  const { data: gallery = [] } = useQuery({ queryKey: ["admin-posts", "gallery"], queryFn: () => api.get<Post[]>("/admin/posts?board=gallery") });
  const { data: videos = [] } = useQuery({ queryKey: ["videos"], queryFn: () => api.get<VideoRow[]>("/videos") });

  const start = weekStart();
  const startYmd = toYmd(start);
  const formName = (key: string | null) => formTypes.find((t) => t.key === key)?.name ?? key ?? "문의";

  const weekSubmissions = submissions.filter((s) => new Date(s.submittedAt) >= start);
  const weekByType = Object.entries(
    weekSubmissions.reduce<Record<string, number>>((acc, s) => {
      const name = formName(s.formType);
      acc[name] = (acc[name] ?? 0) + 1;
      return acc;
    }, {})
  );

  const boardStat = (posts: Post[]) => {
    const published = posts.filter((p) => p.status === "published");
    const thisWeek = published.filter((p) => p.postDate >= startYmd).length;
    const last = formatYmd(latest(published.map((p) => p.postDate)));
    return {
      value: published.length,
      description: [`이번 주 ${thisWeek}건`, last ? `마지막 ${last}` : "아직 글 없음"].join(" · "),
    };
  };
  const noticeStat = boardStat(notices);
  const galleryStat = boardStat(gallery);
  const publishedVideos = videos.filter((v) => v.status === "published");
  const lastSermon = formatYmd(latest(publishedVideos.map((v) => v.sermonDate)));

  const stats = [
    {
      title: "이번 주 받은 신청",
      value: weekSubmissions.length,
      icon: ClipboardList,
      description: weekByType.length ? weekByType.map(([name, n]) => `${name} ${n}`).join(" · ") : `${formatYmd(startYmd)}부터 없음`,
      path: "/admin/form-submissions",
    },
    { title: "교회소식", value: noticeStat.value, icon: Newspaper, description: noticeStat.description, path: "/admin/boards/notice" },
    { title: "사역갤러리", value: galleryStat.value, icon: GalleryHorizontal, description: galleryStat.description, path: "/admin/boards/gallery" },
    {
      title: "설교 영상",
      value: publishedVideos.length,
      icon: Video,
      description: lastSermon ? `최근 설교 ${lastSermon}` : "아직 영상 없음",
      path: "/admin/videos",
    },
  ];

  const recent = [...submissions].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).slice(0, 5);
  const summaryOf = (s: Submission) => {
    const f = s.fieldData ?? {};
    const name = f["이름"] ?? f["성함"] ?? Object.values(f).find((v) => typeof v === "string" && v.trim()) ?? "";
    return name;
  };

  const guides = [
    { icon: Newspaper, title: "교회소식", path: "/admin/boards/notice", text: "주보와 포스터를 올립니다. 분류(주보·포스터)를 고르고 사진을 넣은 뒤 게시하면 홈페이지 교회소식에 바로 보입니다. 임시저장한 글은 홈페이지에 보이지 않습니다." },
    { icon: GalleryHorizontal, title: "사역갤러리", path: "/admin/boards/gallery", text: "사역과 행사 사진을 글 하나에 묶어 올립니다." },
    { icon: Video, title: "설교 영상", path: "/admin/videos", text: "유튜브 링크를 넣으면 제목과 날짜가 채워집니다. 분류(주일·수요·금요·특별 등)를 고르면 홈페이지 설교 메뉴에 나뉘어 보입니다." },
    { icon: ClipboardList, title: "신청 내역", path: "/admin/form-submissions", text: "홈페이지에서 받은 새가족 등록, 상담, 기도 요청 등을 신청서 종류별로 확인합니다." },
    { icon: Image, title: "부서/사역별 사진", path: "/admin/images", text: "다음세대 부서와 행복한대학 페이지의 사진 슬라이드에 들어갈 사진을 관리합니다." },
    { icon: Globe, title: "교회 정보 수정", path: "/admin/site-settings", text: "교회 이름, 연락처, 주소, 예배시간, SNS 링크를 바꾸면 홈페이지에 바로 반영됩니다." },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">관리자 대시보드</h1>
        <p className="text-muted-foreground mt-2">이번 주({formatYmd(startYmd)}부터) 홈페이지 현황입니다</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.title}
              role="button"
              tabIndex={0}
              onClick={() => navigate(stat.path)}
              onKeyDown={(e) => e.key === "Enter" && navigate(stat.path)}
              className="elegant-shadow cursor-pointer transition-colors hover:bg-muted/40"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="elegant-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>최근 신청</CardTitle>
            <CardDescription className="mt-1">가장 최근에 받은 5건</CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate("/admin/form-submissions")}>
            전체 보기 <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">아직 받은 신청이 없습니다.</p>
          ) : (
            <ul className="divide-y">
              {recent.map((s) => (
                <li key={s.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <Badge variant="secondary" className="text-xs shrink-0">{formName(s.formType)}</Badge>
                  <span className="truncate flex-1 min-w-0">{summaryOf(s)}</span>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {new Date(s.submittedAt).toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="elegant-shadow">
        <CardHeader>
          <CardTitle>시작하기</CardTitle>
          <CardDescription>메뉴별로 하는 일입니다. 제목을 누르면 해당 메뉴로 이동합니다.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          {guides.map((g) => {
            const Icon = g.icon;
            return (
              <div key={g.title} className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => navigate(g.path)}
                  className="inline-flex items-center gap-2 font-semibold hover:underline underline-offset-4"
                >
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  {g.title}
                </button>
                <p className="text-sm text-muted-foreground leading-relaxed">{g.text}</p>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
