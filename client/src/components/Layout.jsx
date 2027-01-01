import { Briefcase, Code2, House, LogOut, MessagesSquare, Mic, UserRound } from "lucide-react";
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { clearSession, getUser } from "../lib/api";
import { Logo, ThemeToggle } from "./ui";

const links = [
  ["/dashboard", "Home", House],
  ["/jobs", "Jobs", Briefcase],
  ["/sessions", "Interviews", Mic],
  ["/practice", "Questions", MessagesSquare],
  ["/coding", "Coding", Code2],
];

/** Shell for signed in pages: a sidebar on wide screens, a top bar and tab bar on phones. */
export default function Layout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = getUser();
  if (!user) return <Navigate to="/login" replace />;

  const leave = () => {
    clearSession();
    navigate("/");
  };
  const leaveLabel = user.isDemo ? "Leave demo" : "Sign out";
  const wide = /^\/coding\/./.test(pathname);
  const item = ({ isActive }) => `flex min-h-10 items-center gap-3 rounded-lg px-3 font-medium ${isActive ? "bg-tint text-brand" : "text-soft hover:bg-mist hover:text-ink"}`;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line px-3 py-5 lg:flex">
        <div className="px-2"><Logo to="/dashboard" /></div>
        <nav className="mt-8 grid gap-0.5" aria-label="Main">
          {links.map(([to, label, Icon]) => <NavLink key={to} to={to} className={item}><Icon size={18} aria-hidden="true" /> {label}</NavLink>)}
        </nav>
        <div className="mt-auto grid gap-0.5">
          {user.isDemo && <p className="mb-3 rounded-lg bg-mist px-3 py-2.5 text-sm text-soft"><b className="block text-ink">Demo workspace</b>Removed after 24 hours</p>}
          <NavLink to="/account" className={item}><UserRound size={18} aria-hidden="true" /> {user.isDemo ? "Account" : user.name.split(" ")[0]}</NavLink>
          <div className="flex items-center justify-between"><button type="button" onClick={leave} className={item({})}><LogOut size={18} aria-hidden="true" /> {leaveLabel}</button><ThemeToggle /></div>
        </div>
      </aside>

      <header className="flex items-center justify-between border-b border-line px-4 py-2 lg:hidden">
        <Logo to="/dashboard" />
        <div className="flex"><ThemeToggle /><NavLink to="/account" className="grid size-11 place-items-center" aria-label="Account"><UserRound size={19} /></NavLink><button type="button" onClick={leave} className="grid size-11 place-items-center" aria-label={leaveLabel}><LogOut size={19} /></button></div>
      </header>

      <main className={`mx-auto grid w-full content-start gap-8 px-4 pt-7 pb-28 sm:px-8 lg:pb-16 ${wide ? "max-w-[100rem] lg:pt-6" : "max-w-5xl lg:pt-11"}`}><Outlet /></main>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-sheet lg:hidden" aria-label="Main">
        {links.map(([to, label, Icon]) => <NavLink key={to} to={to} className={({ isActive }) => `grid min-h-16 place-content-center justify-items-center gap-0.5 text-xs font-medium ${isActive ? "text-brand" : "text-soft"}`}><Icon size={20} aria-hidden="true" /> {label}</NavLink>)}
      </nav>
    </div>
  );
}
