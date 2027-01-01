import { ArrowRight, Check, X } from "lucide-react";
import { Link } from "react-router-dom";
import Chair, { InterviewScene } from "../components/Chair";
import { roundColors } from "../lib/rounds";
import RoomPreview from "../components/RoomPreview";
import { Logo, Problem, Spinner } from "../components/ui";
import { getUser } from "../lib/api";
import { useDemo, useSlow } from "../lib/hooks";

const rounds = [["screening", "Screening", 84], ["technical", "Technical", 71], ["behavioural", "Team fit", null], ["design", "System design", null]];

export default function Home() {
  const user = getUser();
  const demo = useDemo();
  const slow = useSlow(demo.starting);
  const start = (
    <button type="button" className="inline-flex min-h-14 items-center gap-2.5 rounded-lg bg-[#ffdf7e] px-7 text-lg font-semibold text-[#16171d] hover:brightness-105 disabled:opacity-70" onClick={demo.start} disabled={demo.starting}>
      {demo.starting ? <><Spinner /> Opening demo</> : <>Try the live demo <ArrowRight size={19} /></>}
    </button>
  );

  return (
    <>
      <div className="bg-[#1b4dff] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <header className="flex min-h-20 items-center justify-between gap-4">
            <Logo onBrand />
            <nav className="flex items-center gap-5 font-medium">
              {user ? <Link className="rounded-lg bg-white px-4 py-2.5 text-[#16171d]" to="/dashboard">Open PrepWise</Link> : <><Link className="hover:underline" to="/login">Sign in</Link><Link className="rounded-lg bg-white px-4 py-2.5 text-[#16171d] max-sm:hidden" to="/signup">Create account</Link></>}
            </nav>
          </header>
          <main className="grid items-end gap-8 pt-8 lg:grid-cols-[1fr_1.1fr] lg:pt-10">
            <div className="grid justify-items-start gap-6 pb-10 lg:pb-24">
              <h1 className="display text-[clamp(3.1rem,7.2vw,6rem)]">Sit the interview before the interview.</h1>
              <p className="max-w-xl text-lg sm:text-xl">Paste a job post and practise every round of it out loud, from the first call to the coding test. Know you are ready before you walk in.</p>
              {start}
              <p>No account required.</p>
              {slow && <p>Starting the server. The first request can take up to a minute.</p>}
              {demo.error && <Problem message={demo.error} onRetry={demo.start} />}
            </div>
            <InterviewScene className="w-full self-end max-lg:max-w-lg" />
          </main>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <section className="grid gap-10 py-16 lg:py-24">
          <div className="grid items-end gap-4 lg:grid-cols-2">
            <h2 className="display text-5xl sm:text-6xl">Every round, for the job you want.</h2>
            <p className="max-w-xl text-lg text-soft">PrepWise reads the job post, compares it with your resume and sets up the rounds that employer is likely to run. Your best score in each one adds up to how ready you are.</p>
          </div>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {rounds.map(([type, title, score]) => (
              <li key={type} className={`flex flex-col justify-between gap-8 rounded-2xl p-5 text-[#16171d] sm:p-7 ${roundColors[type]}`}>
                <Chair type={type} className="h-28 self-start sm:h-40" />
                <div className="flex flex-wrap items-baseline justify-between gap-x-3"><h3 className="text-xl">{title}</h3><span className="font-medium">{score ? `Best ${score}` : "Up next"}</span></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid items-center gap-10 pb-16 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:pb-24">
          <div>
            <h2 className="display text-5xl sm:text-6xl">It asks. It listens. It asks why.</h2>
            <p className="mt-5 max-w-lg text-lg text-soft">A natural voice reads each question, you answer out loud, and the next question digs into what you just said. Afterwards every answer is scored, with your filler words marked in the transcript.</p>
          </div>
          <RoomPreview />
        </section>

        <section className="grid items-center gap-10 pb-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pb-24">
          <CodePreview />
          <div>
            <h2 className="display text-5xl sm:text-6xl">A coding round with real tests.</h2>
            <p className="mt-5 max-w-lg text-lg text-soft">Solve problems in JavaScript or Python, run them against tests, and get a review of your approach, its speed and the question an interviewer would ask next.</p>
          </div>
        </section>
      </div>

      <section className="bg-[#1b4dff] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-8 pt-14 sm:pt-20">
            <div className="grid justify-items-start gap-7 pb-14 sm:pb-20"><h2 className="display max-w-2xl text-5xl sm:text-7xl">Take the seat. Go again until it is easy.</h2>{start}</div>
            <Chair type="technical" flip className="h-64 self-end max-sm:hidden" />
          </div>
          <footer className="border-t border-white/30 py-6">© {new Date().getFullYear()} PrepWise</footer>
        </div>
      </section>
    </>
  );
}

function CodePreview() {
  const tests = [["\"interview\"", true], ["\"aabb\"", true], ["\"\"", false]];
  return (
    <figure className="overflow-hidden rounded-2xl bg-[#16171d] font-mono text-sm text-white sm:text-base" aria-label="Preview of the coding round">
      <pre className="overflow-x-auto p-5 leading-relaxed sm:p-7"><span className="text-[#ff8f73]">def</span> <span className="text-[#ffdf7e]">first_unique</span>(text):{"\n"}    counts = Counter(text){"\n"}    <span className="text-[#ff8f73]">for</span> index, letter <span className="text-[#ff8f73]">in</span> enumerate(text):{"\n"}        <span className="text-[#ff8f73]">if</span> counts[letter] == <span className="text-[#93acff]">1</span>:{"\n"}            <span className="text-[#ff8f73]">return</span> index</pre>
      <ul className="border-t border-white/20 bg-white/5 px-5 py-3 sm:px-7">
        {tests.map(([input, passed]) => <li key={input} className="flex items-center gap-3 py-1.5">{passed ? <Check size={17} className="text-[#74d6a5]" aria-label="Passed" /> : <X size={17} className="text-[#ff9585]" aria-label="Failed" />}{input}{!passed && <span className="text-white/70">expected -1, got null</span>}</li>)}
      </ul>
    </figure>
  );
}
