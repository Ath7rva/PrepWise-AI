import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ScoreRing, SkillRadar } from "../components/charts";
import RoomPreview from "../components/RoomPreview";
import { Logo, Problem, Spinner } from "../components/ui";
import { getUser } from "../lib/api";
import { useDemo, useSlow } from "../lib/hooks";

const REPO = "https://github.com/Ath7rva/PrepWise-AI";

const steps = [
  ["Set up", "Choose a role, level and length. Add a job description or resume and the questions adapt to it."],
  ["Interview", "Answer by voice or text while the interviewer speaks, listens and asks follow up questions."],
  ["Improve", "Read the evaluation of every answer, then practise the skill that needs the most work."],
];

const reportFeatures = [
  ["Scores you can act on", "Each answer is scored with strengths, gaps, improvements and a model answer."],
  ["Delivery analysis", "Filler words are highlighted in your transcript, with answer length and use of examples measured."],
  ["Progress over time", "Every interview updates your score trend and four skill profile."],
  ["Ready to share", "Export the full report as a PDF."],
];

export default function Home() {
  const user = getUser();
  const demo = useDemo();
  const slow = useSlow(demo.starting);
  const start = (
    <button type="button" className="btn-voice min-h-13 px-7 text-lg" onClick={demo.start} disabled={demo.starting}>
      {demo.starting ? <><Spinner /> Opening demo</> : <>Try the live demo <ArrowRight size={19} /></>}
    </button>
  );

  return (
    <>
      <div className="bg-stage text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <header className="flex min-h-20 items-center justify-between gap-4">
            <Logo />
            <nav className="flex items-center gap-3 sm:gap-6">
              <a className="font-medium text-stage-soft hover:text-white max-sm:hidden" href={REPO}>Source code</a>
              {user ? <Link className="btn-stage" to="/dashboard">Open dashboard</Link> : <><Link className="font-medium text-stage-soft hover:text-white" to="/login">Sign in</Link><Link className="btn-stage max-sm:hidden" to="/signup">Create account</Link></>}
            </nav>
          </header>
          <main className="grid items-center gap-10 pt-8 pb-16 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pt-14 lg:pb-24">
            <div className="grid justify-items-start gap-6">
              <h1 className="text-[clamp(2.4rem,5vw,4.1rem)] leading-[1.02] tracking-[-0.035em]">Practise with an interviewer that listens.</h1>
              <p className="max-w-lg text-lg text-stage-soft sm:text-xl">PrepWise runs realistic mock interviews. It speaks, follows up on what you say, and evaluates every answer.</p>
              {start}
              <p className="text-stage-soft">No account required.</p>
              {slow && <p className="text-stage-soft">Starting the server. The first request can take up to a minute.</p>}
              {demo.error && <Problem message={demo.error} onRetry={demo.start} />}
            </div>
            <RoomPreview />
          </main>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <section className="grid gap-8 py-16 md:grid-cols-3 md:gap-12 lg:py-20">
          {steps.map(([title, text], index) => (
            <div key={title} className="border-t-2 border-brand pt-5">
              <h2 className="text-2xl"><span className="text-brand">{index + 1}.</span> {title}</h2>
              <p className="mt-2 text-lg text-soft">{text}</p>
            </div>
          ))}
        </section>

        <section className="grid items-center gap-10 border-t border-line py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
          <figure className="sheet grid gap-6" aria-label="Preview of an interview report">
            <div className="grid items-center gap-6 sm:grid-cols-[auto_1fr]">
              <div className="mx-auto"><ScoreRing score={79} size={150} /></div>
              <SkillRadar skills={[{ label: "Technical", value: 84 }, { label: "Communication", value: 79 }, { label: "Structure", value: 71 }, { label: "Problem solving", value: 82 }]} />
            </div>
            <p className="rounded-xl bg-desk p-5 leading-relaxed">I built the search page for our store. <mark className="filler">Um</mark>, the first version sent a request on every key press, so I added a short delay and cached recent results.</p>
          </figure>
          <div>
            <h2 className="text-3xl sm:text-4xl">A report that shows exactly what to improve</h2>
            <dl className="mt-8 grid gap-6 sm:grid-cols-2">
              {reportFeatures.map(([title, text]) => <div key={title}><dt className="text-lg font-semibold">{title}</dt><dd className="mt-1 text-soft">{text}</dd></div>)}
            </dl>
          </div>
        </section>

        <section className="border-t border-line py-16 lg:py-20">
          <h2 className="text-3xl sm:text-4xl">Architecture</h2>
          <p className="mt-3 max-w-2xl text-lg text-soft">The evaluation and the delivery analysis run in parallel. Model output is validated against a schema before it is stored.</p>
          <div className="mt-9 grid items-center gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1.5fr] lg:gap-4">
            <Part title="Client" stack="React, Vite, Tailwind CSS" text="Interview room, voice input, dashboard and PDF export" />
            <Flow />
            <Part title="API" stack="Node.js, Express, JWT, Zod" text="Accounts, interviews, reports and rate limits" strong />
            <Flow />
            <div className="grid gap-3">
              <Part title="AI models" stack="Llama 3.3 70B, DeepSeek, Inworld TTS" text="Questions, follow ups, evaluation and voice" />
              <Part title="Analysis service" stack="Python" text="Filler words, sentence length and examples" />
              <Part title="Database" stack="MongoDB Atlas, Mongoose" text="Users and reports, with automatic demo expiry" />
            </div>
          </div>
        </section>
      </div>

      <section className="bg-stage text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-6 py-14">
          <h2 className="text-3xl sm:text-4xl">Start your first interview</h2>
          {start}
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-stage-line py-6 text-stage-soft">
          <p>Built by Atharva Salunke</p>
          <a className="text-link text-white" href={REPO}>View the source on GitHub</a>
        </footer>
        </div>
      </section>
    </>
  );
}

const Part = ({ title, stack, text, strong }) => (
  <div className={`grid content-center rounded-xl border p-5 ${strong ? "border-brand bg-tint" : "border-line bg-sheet"}`}><h3>{title}</h3><p className="font-medium text-brand">{stack}</p><p className="mt-1.5 text-soft">{text}</p></div>
);

const Flow = () => <div className="grid place-items-center text-soft" aria-hidden="true"><ArrowRight className="max-lg:rotate-90" /></div>;
