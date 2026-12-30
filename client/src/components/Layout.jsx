import { FileText, LayoutDashboard, LogOut, Plus } from "lucide-react";
import { Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearSession, getUser } from "../lib/api";
import { Logo, ThemeToggle } from "./ui";

const links = [
  ["/dashboard", "Overview", LayoutDashboard],
  ["/sessions", "Reports", FileText],
  ["/interview", "New interview", Plus],
];

/** Shell for signed in pages: a sidebar on wide screens, a top bar and tab bar on phones. */
export default function Layout() {
  const navigate = useNavigate();
  const user = getUser();
  if (!user) return <Navigate to="/login" replace />;

  const leave = () => {
    clearSession();
    navigate("/");
  };
  const leaveLabel = user.isDemo ? "Leave demo" : "Sign out";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col bg-stage px-4 py-6 text-white lg:flex">
        <div className="px-2"><Logo to="/dashboard" /></div>
        <nav className="mt-9 grid gap-1" aria-label="Main">
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium ${isActive ? "bg-stage-raised text-white" : "text-stage-soft hover:text-white"}`}><Icon size={19} aria-hidden="true" /> {label}</NavLink>
          ))}
        </nav>
        <div className="mt-auto grid gap-3 border-t border-stage-line pt-5">
          <div className="flex items-center justify-between pl-3"><p className="min-w-0 truncate"><b>{user.isDemo ? "Demo workspace" : user.name}</b><span className="block truncate text-sm text-stage-soft">{user.isDemo ? "Removed after 24 hours" : user.email}</span></p><ThemeToggle /></div>
          <button type="button" onClick={leave} className="flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium text-stage-soft hover:text-white"><LogOut size={19} aria-hidden="true" /> {leaveLabel}</button>
        </div>
      </aside>

      <header className="flex items-center justify-between bg-stage px-4 py-2.5 text-white lg:hidden">
        <Logo to="/dashboard" />
        <div className="flex"><ThemeToggle /><button type="button" onClick={leave} className="grid size-11 place-items-center" aria-label={leaveLabel}><LogOut size={19} /></button></div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl content-start gap-6 px-4 pt-7 pb-28 sm:px-8 lg:pt-10 lg:pb-16"><Outlet /></main>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-line bg-sheet lg:hidden" aria-label="Main">
        {links.map(([to, label, Icon]) => <NavLink key={to} to={to} className={({ isActive }) => `grid min-h-16 place-content-center justify-items-center gap-0.5 text-sm font-medium ${isActive ? "text-brand" : "text-soft"}`}><Icon size={20} aria-hidden="true" /> {label}</NavLink>)}
      </nav>
    </div>
  );
}
