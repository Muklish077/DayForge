import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity, BarChart3, CalendarDays, CheckCircle2, ChevronLeft, CircleUserRound,
  Flame, Home, LogOut, Menu, NotebookPen, Settings, Sparkles, Target, X
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/app", label: "Overview", icon: Home, end: true },
  { to: "/app/habits", label: "My habits", icon: Target },
  { to: "/app/weekly", label: "Weekly tracker", icon: CalendarDays },
  { to: "/app/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/app/reflection", label: "Daily reflection", icon: NotebookPen },
  { to: "/app/settings", label: "Settings", icon: Settings }
];

export default function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Could not log out.");
    } finally {
      setBusy(false);
    }
  }

  const sidebar = (
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand-row">
        <div className="brand-mark"><Flame size={20} /></div>
        <span className="brand-name">DayForge</span>
        <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19} /></button>
      </div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Icon size={18} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="comeback-card">
          <div className="comeback-icon"><Sparkles size={17} /></div>
          <strong>Progress, not perfection.</strong>
          <span>Every small step counts. Keep showing up.</span>
        </div>
        <button className="nav-link logout-link" onClick={logout} disabled={busy}>
          <LogOut size={18} /><span>{busy ? "Signing out…" : "Log out"}</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="app-shell">
      {sidebar}
      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <div className="app-main">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <div className="topbar-context"><span className="topbar-dot" /> Your personal growth space</div>
          <div className="topbar-user">
            <div className="avatar"><CircleUserRound size={18} /></div>
            <span>{user?.email ?? "Your account"}</span>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
