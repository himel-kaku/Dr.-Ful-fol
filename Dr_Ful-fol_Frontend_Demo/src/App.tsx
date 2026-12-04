import { Navigate, Route, Routes } from "react-router-dom";
import type { ReactNode } from "react";
import type { Role } from "./types";
import { useCurrentUser } from "./lib/store";
import DemoPanel from "./components/DemoPanel";
import Login from "./pages/Login";
import AppLayout from "./layouts/AppLayout";
// farmer
import FarmerHome from "./pages/farmer/Home";
import AskDoctor from "./pages/farmer/AskDoctor";
import FarmerCases from "./pages/farmer/Cases";
import FarmerCaseDetail from "./pages/farmer/CaseDetail";
import Sessions from "./pages/farmer/Sessions";
import NewSession from "./pages/farmer/NewSession";
import SessionDetail from "./pages/farmer/SessionDetail";
import News from "./pages/farmer/News";
import SeedDetail from "./pages/farmer/SeedDetail";
import Notifications from "./pages/Notifications";
// expert
import ExpertDashboard from "./pages/expert/Dashboard";
import CaseQueue from "./pages/expert/Queue";
import CaseReview from "./pages/expert/CaseReview";
import Events from "./pages/expert/Events";
import EventEditor from "./pages/expert/EventEditor";
import Seeds from "./pages/expert/Seeds";
import PostUpdate from "./pages/expert/PostUpdate";
// admin
import AdminDashboard from "./pages/admin/AdminDashboard";
import Approvals from "./pages/admin/Approvals";
import Users from "./pages/admin/Users";
import AdminSettings from "./pages/admin/Settings";

function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const user = useCurrentUser();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return <>{children}</>;
}

function Home() {
  const user = useCurrentUser();
  return <Navigate to={user ? `/${user.role}` : "/login"} replace />;
}

export default function App() {
  const user = useCurrentUser();
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />

        <Route path="/farmer" element={<RequireRole role="farmer"><AppLayout role="farmer" /></RequireRole>}>
          <Route index element={<FarmerHome />} />
          <Route path="ask" element={<AskDoctor />} />
          <Route path="cases" element={<FarmerCases />} />
          <Route path="cases/:id" element={<FarmerCaseDetail />} />
          <Route path="sessions" element={<Sessions />} />
          <Route path="sessions/new" element={<NewSession />} />
          <Route path="sessions/:id" element={<SessionDetail />} />
          <Route path="news" element={<News />} />
          <Route path="seeds/:id" element={<SeedDetail />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

        <Route path="/expert" element={<RequireRole role="expert"><AppLayout role="expert" /></RequireRole>}>
          <Route index element={<ExpertDashboard />} />
          <Route path="cases" element={<CaseQueue />} />
          <Route path="cases/:id" element={<CaseReview />} />
          <Route path="events" element={<Events />} />
          <Route path="events/:id" element={<EventEditor />} />
          <Route path="seeds" element={<Seeds />} />
          <Route path="post" element={<PostUpdate />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

        <Route path="/admin" element={<RequireRole role="admin"><AppLayout role="admin" /></RequireRole>}>
          <Route index element={<AdminDashboard />} />
          <Route path="approvals" element={<Approvals />} />
          <Route path="users" element={<Users />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

        <Route path="*" element={<Home />} />
      </Routes>
      {user && <DemoPanel />}
    </>
  );
}
