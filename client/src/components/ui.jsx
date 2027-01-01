import { Component, useState } from "react";
import { Loader2, Moon, Sun } from "lucide-react";
import { Link } from "react-router-dom";
import { useSlow } from "../lib/hooks";

/** The wordmark. Set onBrand where the background is already the brand colour. */
export function Logo({ to = "/", onBrand = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight">
      <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill={onBrand ? "#ffffff" : "#1b4dff"} />
        <path d="M21 14v21h23" fill="none" stroke={onBrand ? "#1b4dff" : "#ffffff"} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M21 41v10M43 41v10" stroke={onBrand ? "#16171d" : "#ffdf7e"} strokeWidth="6" strokeLinecap="round" />
      </svg>
      PrepWise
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
    <button type="button" onClick={toggle} className="grid size-11 place-items-center rounded-lg hover:bg-current/10" aria-label={dark ? "Use light theme" : "Use dark theme"}>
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
  <p className="max-w-sm text-soft">Starting the server. The first request can take up to a minute.</p>
);

export function Problem({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 rounded-lg border border-pen bg-sheet px-4 text-ink py-3">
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
        <h1>Something went wrong</h1>
        <p>Your saved reports are not affected. Reload the page to continue.</p>
        <button type="button" className="btn" onClick={() => window.location.assign("/dashboard")}>Reload PrepWise</button>
      </main>
    );
  }
}
