import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import DashboardLayout from "./components/DashboardLayout";
import AdminAnnouncements from "./pages/admin/Announcements";
import AdminImages from "./pages/admin/Images";
import AdminVideos from "./pages/admin/Videos";
import AdminFloatingMessages from "./pages/admin/FloatingMessages";
import AdminLayoutSettings from "./pages/admin/LayoutSettings";
import AdminPopups from "./pages/admin/Popups";
import AdminVideoCategories from "./pages/admin/VideoCategories";
import AdminPageGroups from "./pages/admin/PageGroups";
import AdminFormConfig from "./pages/admin/FormConfig";
import AdminFormSubmissions from "./pages/admin/FormSubmissions";
import AdminSiteSettings from "./pages/admin/SiteSettings";
import AdminContentCategories from "./pages/admin/ContentCategories";
import AdminContentPages from "./pages/admin/ContentPages";
import AdminHomeSettings from "./pages/admin/HomeSettings";
import AdminBoardPosts from "./pages/admin/BoardPosts";
import AdminManagers from "./pages/admin/Managers";
import PublicView from "./pages/PublicView";
import AnnouncementDetail from "./pages/AnnouncementDetail";
import AdminLogin from "./pages/AdminLogin";
import Apply from "./pages/Apply";
import SuperAdminDashboard from "./pages/super-admin/SuperAdminDashboard";
import ChurchDetail from "./pages/super-admin/ChurchDetail";
import AdminInvite from "./pages/AdminInvite";
import DynamicContentPage from "./pages/public/DynamicContentPage";
import OnlineConsultation from "./pages/public/OnlineConsultation";
import OnlineRegistration from "./pages/public/OnlineRegistration";
import SundaySermons from "./pages/public/SundaySermons";
import MidweekSermons from "./pages/public/MidweekSermons";
import SpecialSermons from "./pages/public/SpecialSermons";
import NewMember from "./pages/public/NewMember";
import ChurchAbout from "./pages/public/ChurchAbout";
import ChurchWorship from "./pages/public/ChurchWorship";
import ChurchDirections from "./pages/public/ChurchDirections";
import NewsAnnouncements from "./pages/public/NewsAnnouncements";
import NoticeImageViewer from "./pages/public/NoticeImageViewer";
import MinistryBoard from "./pages/public/MinistryBoard";
import JesusPage from "./pages/public/JesusPage";
import SmallChurch from "./pages/public/SmallChurch";
import Departments from "./pages/public/Departments";
import GodsLove from "./pages/public/GodsLove";
import NeighborLove from "./pages/public/NeighborLove";

// 읽기 전용(공개 데모) 빌드에서는 어드민 화면을 열지 않음
const ADMIN_ENABLED = import.meta.env.VITE_PUBLIC_READONLY !== "true";

function Router() {
  const [location] = useLocation();
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const frame = requestAnimationFrame(() => window.scrollTo(0, 0));
    return () => cancelAnimationFrame(frame);
  }, [location]);
  if (!ADMIN_ENABLED && /^\/(admin|super-admin)(\/|$)/.test(location)) {
    return <NotFound />;
  }

  return (
    <Switch>
      <Route path="/super-admin/churches/:id" component={ChurchDetail} />
      <Route path="/super-admin" component={SuperAdminDashboard} />

      <Route path="/apply" component={Apply} />

      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/invite" component={AdminInvite} />
      <Route path="/admin/managers">
        <DashboardLayout><AdminManagers /></DashboardLayout>
      </Route>
      <Route path="/admin/boards/:key">
        <DashboardLayout><AdminBoardPosts /></DashboardLayout>
      </Route>
      <Route path="/admin/announcements">
        <DashboardLayout><AdminAnnouncements /></DashboardLayout>
      </Route>
      <Route path="/admin/images">
        <DashboardLayout><AdminImages /></DashboardLayout>
      </Route>
      <Route path="/admin/videos">
        <DashboardLayout><AdminVideos /></DashboardLayout>
      </Route>
      <Route path="/admin/floating-messages">
        <DashboardLayout><AdminFloatingMessages /></DashboardLayout>
      </Route>
      <Route path="/admin/popups">
        <DashboardLayout><AdminPopups /></DashboardLayout>
      </Route>
      <Route path="/admin/layout">
        <DashboardLayout><AdminLayoutSettings /></DashboardLayout>
      </Route>
      <Route path="/admin/video-categories">
        <DashboardLayout><AdminVideoCategories /></DashboardLayout>
      </Route>
      <Route path="/admin/page-groups">
        <DashboardLayout><AdminPageGroups /></DashboardLayout>
      </Route>
      <Route path="/admin/form-config">
        <DashboardLayout><AdminFormConfig /></DashboardLayout>
      </Route>
      <Route path="/admin/form-submissions">
        <DashboardLayout><AdminFormSubmissions /></DashboardLayout>
      </Route>
      <Route path="/admin/site-settings">
        <DashboardLayout><AdminSiteSettings /></DashboardLayout>
      </Route>
      <Route path="/admin/content-categories">
        <DashboardLayout><AdminContentCategories /></DashboardLayout>
      </Route>
      <Route path="/admin/content-pages">
        <DashboardLayout><AdminContentPages /></DashboardLayout>
      </Route>
      <Route path="/admin/home-settings">
        <DashboardLayout><AdminHomeSettings /></DashboardLayout>
      </Route>
      <Route path="/admin">
        <DashboardLayout><Home /></DashboardLayout>
      </Route>

      <Route path="/church/about" component={ChurchAbout} />
      <Route path="/church/worship" component={ChurchWorship} />
      <Route path="/church/directions" component={ChurchDirections} />
      <Route path="/church/:slug1/:slug2/:slug3">{() => <DynamicContentPage />}</Route>
      <Route path="/church/:slug1/:slug2">{() => <DynamicContentPage />}</Route>
      <Route path="/church/:slug1">{() => <DynamicContentPage />}</Route>
      <Route path="/sermons/sunday" component={SundaySermons} />
      <Route path="/sermons/midweek" component={MidweekSermons} />
      <Route path="/sermons/special" component={SpecialSermons} />
      <Route path="/community/new-member" component={NewMember} />
      <Route path="/community/small-church" component={SmallChurch} />
      <Route path="/community/departments" component={Departments} />
      <Route path="/ministry/god-love" component={GodsLove} />
      <Route path="/ministry/neighbor-love" component={NeighborLove} />
      <Route path="/community/:slug1/:slug2/:slug3">
        {() => <DynamicContentPage rootSlug="community" />}
      </Route>
      <Route path="/community/:slug1/:slug2">
        {() => <DynamicContentPage rootSlug="community" />}
      </Route>
      <Route path="/community/:slug1">
        {() => <DynamicContentPage rootSlug="community" />}
      </Route>
      <Route path="/ministry/:slug1/:slug2/:slug3">
        {() => <DynamicContentPage rootSlug="ministry" />}
      </Route>
      <Route path="/ministry/:slug1/:slug2">
        {() => <DynamicContentPage rootSlug="ministry" />}
      </Route>
      <Route path="/ministry/:slug1">
        {() => <DynamicContentPage rootSlug="ministry" />}
      </Route>
      <Route path="/canaan/online-consultation" component={OnlineConsultation} />
      <Route path="/canaan/online-registration" component={OnlineRegistration} />

      <Route path="/canaan/:slug1/:slug2/:slug3">
        {() => <DynamicContentPage rootSlug="canaan" />}
      </Route>
      <Route path="/canaan/:slug1/:slug2">
        {() => <DynamicContentPage rootSlug="canaan" />}
      </Route>
      <Route path="/canaan/:slug1">
        {() => <DynamicContentPage rootSlug="canaan" />}
      </Route>

      <Route path="/news/announcements/:id/images" component={NoticeImageViewer} />
      <Route path="/news/announcements" component={NewsAnnouncements} />
      <Route path="/news/ministry-board" component={MinistryBoard} />
      <Route path="/jesus" component={JesusPage} />

      <Route path="/" component={PublicView} />
      <Route path="/:churchSlug" component={PublicView} />
      <Route path="/:churchSlug/announcements/:id" component={AnnouncementDetail} />
      <Route path="/announcements/:id" component={AnnouncementDetail} />

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
