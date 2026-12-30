import { LogOut } from "lucide-react";
import { Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearSession, getUser } from "../lib/api";
import { Logo, ThemeToggle } from "./ui";

const links = [
  ["/dashboard", "Overview"],
  ["/sessions", "Sessions"],
];

/** Shell for signed in pages. */
export default function Layout() {
  const navigate = useNavigate();
  const user = getUser();
  if (!user) return <Navigate to="/login" replace />;

  const leave = () => {
    clearSession();
    navigate("/");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
      <header className="flex min-h-18 items-center justify-between gap-x-6 py-3">
        <div className="flex items-center gap-x-5 sm:gap-x-8">
          <Logo to="/dashboard" />
          <nav className="flex gap-4 sm:gap-5" aria-label="Main">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `py-2 font-semibold underline-offset-8 ${isActive ? "underline decoration-2" : "text-soft hover:text-ink"}`}>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button type="button" onClick={leave} className="flex min-h-11 items-center gap-2 rounded-md px-3 font-semibold hover:bg-ink/10" aria-label={user.isDemo ? "Leave demo" : "Sign out"}>
            <LogOut size={18} aria-hidden="true" /> <span className="max-sm:hidden">{user.isDemo ? "Leave demo" : "Sign out"}</span>
          </button>
        </div>
      </header>
      {user.isDemo && <p className="mb-6 border-l-4 border-mark pl-3 text-soft">Private demo with three sample sessions. Yours to try, deleted after 24 hours.</p>}
      <main className="grid gap-7"><Outlet /></main>
    </div>
  );
}
