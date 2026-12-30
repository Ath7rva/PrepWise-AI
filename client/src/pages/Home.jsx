import { Link } from "react-router-dom";
import { Logo, Problem, Spinner, ThemeToggle, WakingUp } from "../components/ui";
import { getUser } from "../lib/api";
import { useDemo, useSlow } from "../lib/hooks";

const parts = [
  ["Questions for your role", "Pick a role and level. Paste a job description or your resume and the questions use it."],
  ["Answer the way you like", "Type, or press dictate and talk. You can go back, skip, or refresh the page without losing an answer."],
  ["Every answer marked", "A score, what worked, what was missing, and a stronger version you could say out loud."],
  ["Practice that adapts", "The app tracks four skills across sessions and can aim the next interview at your weakest one."],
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
            <h1 className="text-[clamp(2.5rem,5.2vw,3.9rem)] leading-[0.98]">Get your interview answers marked before the real one.</h1>
            <p className="max-w-lg text-xl text-soft">Take a short mock interview for your role. An AI interviewer scores each answer and shows you what a stronger one sounds like.</p>
            <button type="button" className="btn px-7 py-3.5 text-lg" onClick={demo.start} disabled={demo.starting}>
              {demo.starting ? <><Spinner /> Opening the demo</> : "Try it without an account"}
            </button>
            {slow && <WakingUp />}
            {demo.error && <Problem message={demo.error} onRetry={demo.start} />}
          </div>
          <MarkedAnswer />
        </section>

        <section className="border-t border-line py-12">
          <dl className="grid gap-x-16 gap-y-8 md:grid-cols-2">
            {parts.map(([title, text]) => (
              <div key={title}><dt className="font-display text-xl font-bold">{title}</dt><dd className="mt-1 max-w-md text-soft">{text}</dd></div>
            ))}
          </dl>
        </section>

        <section className="grid gap-3 border-t border-line pt-10">
          <h2>Under the hood</h2>
          <p className="max-w-2xl text-soft">React and Tailwind in the browser, Node.js, Express and MongoDB behind it, and language models through OpenRouter. Each model reply is checked against a schema before it reaches the page. Built by Atharva Salunke.</p>
          <p><a className="text-link" href="https://github.com/Ath7rva/prepwise-ai">Read the code</a></p>
        </section>
      </main>
    </div>
  );
}

/** The product in one picture: a real question, an average answer, and the marks it would get. */
function MarkedAnswer() {
  return (
    <figure className="sheet grid gap-5 sm:p-9">
      <div className="flex items-start justify-between gap-6">
        <h2 className="text-xl sm:text-2xl">When would you pick MongoDB over a relational database?</h2>
        <p className="font-display text-4xl font-bold text-pen" aria-label="Score 64 out of 100">64</p>
      </div>
      <p className="font-serif text-lg leading-relaxed">
        “When <span className="mark">the data does not have a fixed shape</span>, like storing interview sessions with nested questions. It is also <span className="underline decoration-pen decoration-wavy underline-offset-4">faster</span>.”
      </p>
      <ul className="grid gap-2 border-l-2 border-pen pl-4 text-pen">
        <li>Good example. You tied it to something real.</li>
        <li>Faster at what? Say reading one whole document, or drop the claim.</li>
        <li>You never said what you give up. An interviewer will ask.</li>
      </ul>
      <figcaption className="text-soft">An example of the notes you get on each answer</figcaption>
    </figure>
  );
}
