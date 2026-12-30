import { Component, useState } from "react";
import { Loader2, Moon, Sun } from "lucide-react";
import { Link } from "react-router-dom";
import { useSlow } from "../lib/hooks";

export function Logo({ to = "/" }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 font-display text-xl font-bold">
      <img src="/favicon.svg" alt="" width="30" height="30" /> <span className={to === "/" ? "" : "max-sm:sr-only"}>PrepWise</span>
    </Link>
  );
}

export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = () => {
    document.documentElement.classList.toggle("dark", !dark);
    localStorage.setItem("theme", dark ? "light" : "dark");
    setDark(!dark);
  };
  return (
    <button type="button" onClick={toggle} className="grid size-11 place-items-center rounded-md hover:bg-ink/10" aria-label={dark ? "Use light theme" : "Use dark theme"}>
      {dark ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}

export const Spinner = ({ size = 18 }) => <Loader2 size={size} className="animate-spin" aria-hidden="true" />;

export function Loading({ label }) {
  const slow = useSlow(true);
  return (
    <div role="status" className="grid min-h-[45vh] place-content-center justify-items-center gap-2 text-center text-soft">
      <p className="flex items-center gap-3"><Spinner /> {label}</p>
      {slow && <WakingUp />}
    </div>
  );
}

export const WakingUp = () => (
  <p className="max-w-sm text-soft">The API runs on a free server that sleeps when nobody visits. Waking it takes up to a minute, then it is quick.</p>
);

export function Problem({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 rounded-md border border-pen bg-sheet px-4 py-3">
      <p>{message}</p>
      {onRetry && <button type="button" className="text-link min-h-9" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="grid min-h-screen place-content-center justify-items-start gap-4 p-6">
        <h1>This page hit a problem</h1>
        <p>Your finished sessions are saved. Reload to carry on.</p>
        <button type="button" className="btn" onClick={() => window.location.assign("/dashboard")}>Reload PrepWise</button>
      </main>
    );
  }
}
