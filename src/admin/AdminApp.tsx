import { Navigate, Route, Routes } from "react-router-dom";
import { ContentLoader } from "../components/cms/ContentStatus";
import AuthProvider from "./auth/AuthProvider";
import { useAuth } from "./auth/authContext";
import AdminLayout from "./AdminLayout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import PagesListPage from "./pages/PagesListPage";
import PageEditorPage from "./pages/PageEditorPage";
import ProgramsPage from "./pages/ProgramsPage";
import AnnouncementsPage from "./pages/AnnouncementsPage";
import MediaPage from "./pages/MediaPage";
import SettingsPage from "./pages/SettingsPage";
import "./admin.css";

/**
 * Front-end guard for a nicer experience only.
 * The real protection is in Laravel: every /api/admin route requires
 * auth:sanctum + the admin middleware.
 */
function RequireAdmin() {
  const { user, loading } = useAuth();
  if (loading) return <ContentLoader tall label="Checking your session…" />;
  if (!user) return <Navigate to="/admin/login" replace />;
  return <AdminLayout />;
}

function AdminApp() {
  return (
    <AuthProvider>
      <div className="admin-root">
        <Routes>
          <Route path="login" element={<LoginPage />} />
          <Route element={<RequireAdmin />}>
            <Route index element={<DashboardPage />} />
            <Route path="pages" element={<PagesListPage />} />
            <Route path="pages/:id" element={<PageEditorPage />} />
            <Route path="programs" element={<ProgramsPage />} />
            <Route path="announcements" element={<AnnouncementsPage />} />
            <Route path="media" element={<MediaPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default AdminApp;
