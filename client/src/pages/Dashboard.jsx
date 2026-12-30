import { lazy, Suspense, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ScoreRing, SkillRadar } from "../components/charts";
import VoiceLine from "../components/VoiceLine";
import { Loading, Problem, Spinner } from "../components/ui";
import { clearSamples, errorMessage, fetchSummary, getUser, loadSamples } from "../lib/api";
import { formatDate, formatDuration, verdict } from "../lib/format";
import { useLoad } from "../lib/hooks";
import { roles } from "../lib/roles";

const TrendChart = lazy(() => import("../components/TrendChart"));

export default function Dashboard() {
  const user = getUser();
  const { data, error, retry } = useLoad(fetchSummary);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const change = (request) => async () => {
    setBusy(true);
    setProblem("");
    try {
      await request();
      retry();
    } catch (failure) {
      setProblem(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  };
  if (error) return <Problem message={error} onRetry={retry} />;
  if (!data) return <Loading label="Loading your overview" />;

  if (!data.total) {
    return (
      <>
        <section className="grid gap-7 overflow-hidden rounded-2xl bg-stage p-6 text-white sm:p-10">
          <div>
            <h1 className="text-3xl sm:text-4xl">{user.isDemo ? "Welcome to PrepWise" : `Welcome, ${user.name.split(" ")[0]}`}</h1>
            <p className="mt-3 max-w-xl text-lg text-stage-soft">Choose a role to start your first mock interview. Three questions take about five minutes.</p>
          </div>
          <VoiceLine className="h-14 text-voice sm:h-20" />
          <div className="flex flex-wrap gap-2.5">
            {roles.map((role) => <Link key={role} to="/interview" state={{ role }} className="btn-stage">{role}</Link>)}
          </div>
        </section>
        {user.isDemo && (
          <section className="sheet flex flex-wrap items-center justify-between gap-4">
            <div><h2>Explore with sample data</h2><p className="mt-1 text-soft">Load three example interviews to see reports and progress tracking.</p></div>
            <button type="button" className="btn-plain" disabled={busy} onClick={change(loadSamples)}>{busy && <Spinner />} Load sample data</button>
          </section>
        )}
        {problem && <Problem message={problem} />}
      </>
    );
  }

  const latest = data.trend.at(-1);
  const difference = data.trend.length > 1 ? latest.score - data.trend.at(-2).score : 0;
  const radar = data.skills.map(({ label, average }) => ({ label, value: average }));
  const stats = [["Interviews", data.total], ["Average score", data.averageScore], ["Best score", data.bestScore], ["Practice time", formatDuration(data.practiceSeconds || 0)]];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>Overview</h1>
        <Link className="btn" to="/interview">New interview <ArrowRight size={18} /></Link>
      </div>
      {data.hasSamples && (
        <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg bg-tint px-4 py-3">
          <span><b>Showing sample data.</b> Example interviews are included in these results.</span>
          <button type="button" className="text-link" disabled={busy} onClick={change(clearSamples)}>Remove sample data</button>
        </p>
      )}
      {problem && <Problem message={problem} />}

      <section className="grid items-center gap-8 rounded-2xl bg-stage p-6 text-white sm:p-8 md:grid-cols-[auto_1fr] md:gap-10">
        <ScoreRing score={latest.score} onStage />
        <div className="grid gap-5">
          <div>
            <p className="text-stage-soft">Latest interview, {formatDate(latest.date)}</p>
            <h2 className="mt-1 text-2xl">{latest.role}: {verdict(latest.score).toLowerCase()}</h2>
            {difference !== 0 && <p className="mt-1.5 text-stage-soft">{Math.abs(difference)} points {difference > 0 ? "higher" : "lower"} than the previous interview.</p>}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="btn-voice" to={`/sessions/${latest.id}`}>View report</Link>
            <Link className="btn-stage" to="/interview" state={{ role: latest.role, practiceMode: "weak-area" }}>Practise {data.weakest.label.toLowerCase()}</Link>
          </div>
        </div>
      </section>

      <dl className="grid grid-cols-2 rounded-xl border border-line bg-sheet md:grid-cols-4">
        {stats.map(([label, value]) => <div key={label} className="border-line p-5 nth-[n+3]:border-t even:border-l md:border-t-0! md:not-first:border-l sm:px-7"><dt className="text-sm text-soft">{label}</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{value}</dd></div>)}
      </dl>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <section className="sheet min-w-0">
          <h2>Score trend</h2>
          {data.trend.length > 1 ? (
            <Suspense fallback={<div className="h-65" />}><TrendChart points={data.trend} /></Suspense>
          ) : <p className="mt-3 text-soft">Complete another interview to see your trend.</p>}
        </section>
        <section className="sheet"><h2 className="mb-3">Skill profile</h2><SkillRadar skills={radar} /></section>
      </div>

      <section className="sheet px-0! pb-0!">
        <div className="flex items-center justify-between px-5 pb-4 sm:px-7"><h2>Recent interviews</h2><Link className="text-link" to="/sessions">View all reports</Link></div>
        <ul>
          {data.trend.slice(-4).reverse().map((item) => (
            <li key={item.id} className="border-t border-line">
              <Link to={`/sessions/${item.id}`} className="grid grid-cols-[1fr_auto] items-center gap-4 px-5 py-3.5 hover:bg-desk sm:px-7">
                <span><b className="font-semibold">{item.role}</b><span className="block text-sm text-soft">{item.difficulty && `${item.difficulty}, `}{formatDate(item.date)}{item.isSample && ", sample report"}</span></span>
                <ScoreRing score={item.score} size={50} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
