import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import VoiceLine from "../components/VoiceLine";
import { Logo, Problem, Spinner, ThemeToggle, WakingUp } from "../components/ui";
import { errorMessage, getUser, login, register, saveSession } from "../lib/api";
import { useDemo, useSlow } from "../lib/hooks";

export default function Auth({ mode }) {
  const signup = mode === "signup";
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const demo = useDemo();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const slow = useSlow(busy || demo.starting);
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  if (getUser() && !busy && !demo.starting) return <Navigate to="/dashboard" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      saveSession(await (signup ? register(form) : login({ email: form.email, password: form.password })));
      navigate("/dashboard");
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1fr_1.1fr]">
      <aside className="hidden flex-col justify-between bg-stage p-10 text-white lg:flex">
        <Logo />
        <div className="grid gap-8"><VoiceLine className="h-28 text-voice" /><p className="max-w-md text-3xl leading-tight font-bold tracking-tight">Practise with an interviewer that listens.</p></div>
        <p className="text-stage-soft">Voice interviews, follow up questions and a detailed report.</p>
      </aside>
      <div className="px-4 pb-16 sm:px-10">
      <header className="flex min-h-20 items-center justify-between lg:justify-end"><span className="lg:hidden"><Logo /></span><ThemeToggle /></header>
      <main className="mx-auto grid max-w-md gap-7 pt-6 sm:pt-12">
        <h1>{signup ? "Create your account" : "Sign in"}</h1>
        {params.get("expired") && !error && <p className="rounded-lg bg-tint px-4 py-3">Your session ended. Sign in again to continue.</p>}
        {(error || demo.error) && <Problem message={error || demo.error} />}
        <form onSubmit={submit} className="grid gap-5">
          {signup && <label className="field">Name<input className="input" name="name" value={form.name} onChange={change} autoComplete="name" maxLength={80} required /></label>}
          <label className="field">Email<input className="input" type="email" name="email" value={form.email} onChange={change} autoComplete="email" required /></label>
          <label className="field">
            Password
            <span className="relative block">
              <input className="input pr-13" type={show ? "text" : "password"} name="password" value={form.password} onChange={change} minLength={signup ? 8 : undefined} maxLength={72} autoComplete={signup ? "new-password" : "current-password"} required />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-soft hover:text-ink">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </span>
            {signup && <small>At least 8 characters</small>}
          </label>
          <button className="btn" disabled={busy || demo.starting}>{busy && <Spinner />}{signup ? "Create account" : "Sign in"}</button>
        </form>
        {slow && <WakingUp />}
        <p>{signup ? "Already have an account?" : "New here?"} <Link className="text-link" to={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create an account"}</Link></p>
        <div className="grid justify-items-start gap-3 border-t border-line pt-7">
          <p>Explore the platform with a demo account.</p>
          <button type="button" className="btn-plain" onClick={demo.start} disabled={busy || demo.starting}>{demo.starting && <Spinner />}Continue with demo</button>
        </div>
      </main>
      </div>
    </div>
  );
}
