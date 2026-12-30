import { Link } from "react-router-dom";
import { Logo, Problem, Spinner, ThemeToggle, WakingUp } from "../components/ui";
import { getUser } from "../lib/api";
import { useDemo, useSlow } from "../lib/hooks";

const features = [
  ["Role based questions", "Questions generated for the selected role, level and tech stack, with optional job description and resume input."],
  ["Voice and text answers", "Respond by typing or with speech to text. Progress is saved throughout the interview."],
  ["Structured evaluation", "Every answer receives a score, strengths, gaps, improvements and a model answer."],
  ["Answer analysis", "Measures length, filler words, question keyword coverage and use of examples in each response."],
  ["Progress tracking", "Score trends and a four skill breakdown across every completed interview."],
  ["Downloadable reports", "Export any interview as a PDF with the full evaluation."],
];

export default function Home() {
  const user = getUser();
  const demo = useDemo();
  const slow = useSlow(demo.starting);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-8">
      <header className="flex min-h-20 items-center justify-between">
        <Logo />
        <nav className="flex items-center gap-2 sm:gap-5">
          <ThemeToggle />
          {user ? <Link className="btn" to="/dashboard">Open dashboard</Link> : (
            <>
              <Link className="text-link" to="/login">Sign in</Link>
              <Link className="btn-plain hidden sm:inline-flex" to="/signup">Create account</Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="grid items-center gap-10 py-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:py-14">
          <div className="grid justify-items-start gap-6">
            <h1 className="text-[clamp(2.5rem,5.2vw,3.9rem)] leading-[0.98]">AI mock interviews with structured feedback</h1>
            <p className="max-w-lg text-xl text-soft">Practise role specific interviews, receive a detailed evaluation of every answer, and track your improvement over time.</p>
            <button type="button" className="btn px-7 py-3.5 text-lg" onClick={demo.start} disabled={demo.starting}>
              {demo.starting ? <><Spinner /> Loading demo</> : "Try the demo"}
            </button>
            {slow && <WakingUp />}
            {demo.error && <Problem message={demo.error} onRetry={demo.start} />}
          </div>
          <ReportPreview />
        </section>

        <section className="border-t border-line py-12">
          <h2 className="mb-8 text-2xl">Features</h2>
          <dl className="grid gap-x-12 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
            {features.map(([title, text]) => (
              <div key={title}><dt className="font-display text-xl font-bold">{title}</dt><dd className="mt-1 max-w-md text-soft">{text}</dd></div>
            ))}
          </dl>
        </section>

      </main>

      <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-line pt-6 text-soft">
        <p>Built by Atharva Salunke with React, Node.js, Express, MongoDB and Python.</p>
        <a className="text-link text-ink" href="https://github.com/Ath7rva/PrepWise-AI">Source code</a>
      </footer>
    </div>
  );
}

const previewSkills = [["Technical", 84], ["Communication", 79], ["Structure", 72], ["Problem solving", 81]];

/** Preview of the report a candidate receives after an interview. */
function ReportPreview() {
  return (
    <figure className="sheet grid gap-7 sm:p-9">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h2 className="text-2xl">Interview report</h2>
          <p className="mt-1 text-soft">Full Stack Developer, intermediate</p>
        </div>
        <p className="text-right"><b className="font-display text-6xl leading-none text-pass">79</b><span className="block text-soft">out of 100</span></p>
      </div>
      <div className="grid gap-4">
        {previewSkills.map(([label, value]) => (
          <div key={label}>
            <p className="flex justify-between"><span>{label}</span><b>{value}</b></p>
            <div className="mt-1.5 h-2 bg-desk"><div className="h-full bg-ink" style={{ width: `${value}%` }} /></div>
          </div>
        ))}
      </div>
      <dl className="grid grid-cols-3 gap-4 border-t border-line pt-5">
        {[["Questions", "5"], ["Duration", "11 min"], ["Filler words", "3"]].map(([label, value]) => <div key={label}><dt className="text-soft">{label}</dt><dd className="font-display text-2xl font-bold">{value}</dd></div>)}
      </dl>
      <figcaption className="sr-only">Sample interview report</figcaption>
    </figure>
  );
}
