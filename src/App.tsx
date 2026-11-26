import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Outlet, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SiteSettingsProvider from "./context/SiteSettingsProvider";
import { ContentLoader } from "./components/cms/ContentStatus";
import Home from "./pages/Home";
import About from "./pages/About";
import Donate from "./pages/Donate";
import Announcements from "./pages/Announcements";
import AnnouncementDetail from "./pages/AnnouncementDetail";
import CmsPage from "./pages/CmsPage";

// The CMS dashboard is loaded only when someone opens /admin.
const AdminApp = lazy(() => import("./admin/AdminApp"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** The public website: same Navbar / main / Footer layout as before. */
function PublicLayout() {
  return (
    <SiteSettingsProvider>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </SiteSettingsProvider>
  );
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<ContentLoader tall label="Loading CMS…" />}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/donate" element={<Donate />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/announcements/:id" element={<AnnouncementDetail />} />
          <Route path="/pages/:slug" element={<CmsPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
