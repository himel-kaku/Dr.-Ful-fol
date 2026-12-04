import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Bell, CalendarRange, Camera, ClipboardList, Home, LayoutDashboard, LogOut, Megaphone, Menu, Newspaper,
  Settings, ShieldCheck, Sprout, Users, Wheat, X,
} from "lucide-react";
import type { Role } from "../types";
import { useCurrentUser, useDB } from "../lib/store";
import { logout } from "../lib/api";
import { Avatar, cx } from "../components/ui";

interface NavItem {
  to: string;
  label: string;
  short?: string; // label in the mobile bottom bar
  icon: typeof Home;
  end?: boolean;
  primary?: boolean; // big round button in the mobile bottom bar
  badge?: "waiting" | "pending" | "farmerOpen";
}

const NAVS: Record<Role, NavItem[]> = {
  farmer: [
    { to: "/farmer", label: "Home", icon: Home, end: true },
    { to: "/farmer/sessions", label: "Crop sessions", short: "Sessions", icon: Sprout },
    { to: "/farmer/ask", label: "Ask the crop doctor", short: "Ask", icon: Camera, primary: true },
    { to: "/farmer/cases", label: "My cases", icon: ClipboardList, badge: "farmerOpen" },
    { to: "/farmer/news", label: "News & seeds", short: "News", icon: Newspaper },
  ],
  expert: [
    { to: "/expert", label: "Dashboard", short: "Home", icon: LayoutDashboard, end: true },
    { to: "/expert/cases", label: "Case queue", short: "Cases", icon: ClipboardList, badge: "waiting" },
    { to: "/expert/events", label: "Crop events", short: "Events", icon: CalendarRange },
    { to: "/expert/seeds", label: "Seed varieties", short: "Seeds", icon: Wheat },
    { to: "/expert/post", label: "Post an update", short: "Post", icon: Megaphone },
  ],
  admin: [
    { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/admin/approvals", label: "Expert approvals", short: "Approvals", icon: ShieldCheck, badge: "pending" },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/settings", label: "Settings", icon: Settings },
  ],
};

const SUBTITLE: Record<Role, string> = { farmer: "Farmer app", expert: "Food expert portal", admin: "Admin panel" };

/**
 * One responsive layout for every role.
 * - Computer (md and wider): full-screen with a sidebar.
 * - Phone: top bar + bottom navigation bar.
 */
export default function AppLayout({ role }: { role: Role }) {
  const user = useCurrentUser()!;
  const db = useDB();
  const nav = useNavigate();
  const loc = useLocation();
  const [drawer, setDrawer] = useState(false);
  const scroller = useRef<HTMLElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    setDrawer(false);
  }, [loc.pathname]);

  const unread = db.notifications.filter((n) => n.userId === user.id && !n.read).length;
  const badges = {
    waiting: db.cases.filter((c) => c.assignedExpertId === user.id && (c.status === "assigned" || c.status === "need_info")).length,
    pending: db.users.filter((u) => u.status === "pending").length,
    farmerOpen: db.cases.filter((c) => c.farmerId === user.id && c.status === "need_info").length,
  };
  const items = NAVS[role];
  const doLogout = () => {
    logout();
    nav("/login");
  };

  const sidebar = (
    <aside className="flex h-full w-64 flex-col bg-deep text-pale">
      <Link to={`/${role}`} className="flex items-center gap-3 px-5 py-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mint text-deep"><Sprout size={22} /></span>
        <span>
          <span className="block text-lg font-extrabold text-white">Dr. Ful‑fol</span>
          <span className="block text-xs text-mint">{SUBTITLE[role]}</span>
        </span>
      </Link>
      {role === "farmer" && (
        <Link to="/farmer/ask" className="mx-3 mb-3 flex items-center justify-center gap-2 rounded-xl bg-mint px-3 py-2.5 text-sm font-bold text-ink hover:bg-white">
          <Camera size={18} /> Ask the crop doctor
        </Link>
      )}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {items.filter((n) => !(role === "farmer" && n.primary)).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end}
            className={({ isActive }) => cx("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold", isActive ? "bg-mid text-white" : "hover:bg-mid/60 hover:text-white")}>
            <n.icon size={18} /> {n.label}
            {n.badge && badges[n.badge] > 0 && <span className="ml-auto rounded-full bg-mint px-2 text-xs font-bold text-ink">{badges[n.badge]}</span>}
          </NavLink>
        ))}
        <NavLink to={`/${role}/notifications`}
          className={({ isActive }) => cx("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold", isActive ? "bg-mid text-white" : "hover:bg-mid/60 hover:text-white")}>
          <Bell size={18} /> Notifications
          {unread > 0 && <span className="ml-auto rounded-full bg-red-500 px-2 text-xs font-bold text-white">{unread}</span>}
        </NavLink>
      </nav>
      <div className="m-3 flex items-center gap-3 rounded-xl bg-mid/60 p-3">
        <Avatar name={user.name} dark />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">{user.name}</p>
          <p className="truncate text-xs">{user.title ?? (role === "farmer" ? `Farmer · ${user.district}` : "Administrator")}</p>
        </div>
        <button onClick={doLogout} className="rounded-lg p-1.5 hover:bg-deep" aria-label="Log out"><LogOut size={16} /></button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-[100dvh] bg-tint">
      {/* computer: fixed sidebar */}
      <div className="hidden md:block">{sidebar}</div>

      {/* phone: slide-in drawer (account + extra links) */}
      {drawer && (
        <div className="fixed inset-0 z-50 flex md:hidden" onClick={() => setDrawer(false)}>
          <div className="animate-rise" onClick={(e) => e.stopPropagation()}>{sidebar}</div>
          <div className="flex-1 bg-ink/40">
            <button className="m-3 rounded-full bg-white p-2 text-ink" aria-label="Close menu"><X size={18} /></button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* top bar */}
        <header className="flex items-center justify-between gap-3 border-b border-soft bg-white px-4 py-3 md:px-6">
          <div className="flex items-center gap-2">
            <button className="rounded-lg p-1.5 text-ink hover:bg-soft md:hidden" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu size={22} /></button>
            <Link to={`/${role}`} className="flex items-center gap-2 md:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-deep text-mint"><Sprout size={18} /></span>
              <span className="text-lg font-extrabold text-ink">Dr. Ful‑fol</span>
            </Link>
            <p className="hidden text-sm text-body md:block">Welcome back, <b className="text-ink">{user.name}</b></p>
          </div>
          <Link to={`/${role}/notifications`} className="relative rounded-full p-2 text-ink hover:bg-soft" aria-label={`Notifications, ${unread} unread`}>
            <Bell size={20} />
            {unread > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{unread}</span>}
          </Link>
        </header>

        <main ref={scroller} className="flex-1 overflow-y-auto overflow-x-hidden">
          <div key={loc.pathname} className="animate-rise mx-auto max-w-6xl p-4 pb-28 md:p-8">
            <Outlet />
          </div>
        </main>

        {/* phone: bottom navigation */}
        <nav className={cx("grid border-t border-soft bg-white px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 md:hidden", items.length === 5 ? "grid-cols-5" : "grid-cols-4")}>
          {items.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => cx("relative flex flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold", isActive ? "text-brand" : "text-body")}>
              {n.primary ? (
                <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-lg ring-4 ring-white"><n.icon size={22} /></span>
              ) : (
                <n.icon size={20} />
              )}
              {n.short ?? n.label}
              {n.badge && badges[n.badge] > 0 && <span className="absolute right-3 top-0 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{badges[n.badge]}</span>}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
