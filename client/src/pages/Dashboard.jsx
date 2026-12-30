import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { Loading, Problem, Spinner } from "../components/ui";
import { clearSamples, errorMessage, fetchSummary, getUser, loadSamples } from "../lib/api";
import { scoreColor, verdict } from "../lib/format";
import { useLoad } from "../lib/hooks";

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
      <section className="sheet grid justify-items-start gap-4 sm:p-12">
        <h1>{user.isDemo ? "Welcome to PrepWise" : `Welcome, ${user.name.split(" ")[0]}`}</h1>
        <p className="max-w-xl text-soft">Complete your first mock interview to see your scores, skill breakdown and progress here.</p>
        <div className="flex flex-wrap gap-3">
          <Link className="btn" to="/interview">Start your first interview</Link>
          {user.isDemo && <button type="button" className="btn-plain" disabled={busy} onClick={change(loadSamples)}>{busy && <Spinner />} View with sample data</button>}
        </div>
        {problem && <Problem message={problem} />}
      </section>
    );
  }

  const latest = data.trend.at(-1);
  const difference = data.trend.length > 1 ? latest.score - data.trend[0].score : 0;
  const skills = [...data.skills].sort((a, b) => a.average - b.average);

  return (
    <>
      {data.hasSamples && (
        <p className="sheet flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
          <span><b>Showing sample data.</b> Example interviews are included in these results.</span>
          <button type="button" className="text-link" disabled={busy} onClick={change(clearSamples)}>Remove sample data</button>
        </p>
      )}
      {problem && <Problem message={problem} />}
      <section className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-end">
        <div className="grid justify-items-start gap-4">
          <h1>Overview</h1>
          <p className="max-w-lg text-lg text-soft">
            Latest interview: {latest.role}, {latest.score} out of 100 ({verdict(latest.score).toLowerCase()}).
            {difference > 0 && ` Up ${difference} points since the first interview.`}
            {difference < 0 && ` Down ${-difference} points since the first interview.`}
            {" "}Focus area: {data.weakest.label.toLowerCase()}.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className="btn" to="/interview">New interview</Link>
            <Link className="btn-plain" to="/interview" state={{ practiceMode: "weak-area" }}>Practise {data.weakest.label.toLowerCase()}</Link>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-4 md:justify-self-end">
          {[["Interviews", data.total], ["Average", data.averageScore], ["Best score", data.bestScore]].map(([label, value]) => (
            <div key={label} className="border-t-2 border-ink pt-2 md:w-24"><dt className="text-soft">{label}</dt><dd className="font-display text-3xl font-bold">{value}</dd></div>
          ))}
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="sheet">
          <h2>Score trend</h2>
          {data.trend.length > 1 ? (
            <Suspense fallback={<div className="h-64" />}><TrendChart points={data.trend} /></Suspense>
          ) : <p className="mt-3 text-soft">Complete another interview to see your trend.</p>}
        </section>
        <section className="sheet grid content-start gap-5">
          <h2>Skill breakdown</h2>
          {skills.map((skill) => (
            <div key={skill.key}>
              <p className="flex justify-between"><span>{skill.label}</span><b className={scoreColor(skill.average)}>{skill.average}</b></p>
              <div className="mt-1.5 h-2 bg-desk"><div className="h-full bg-ink" style={{ width: `${skill.average}%` }} /></div>
            </div>
          ))}
          <p><Link className="text-link" to="/sessions">View all reports</Link></p>
        </section>
      </div>
    </>
  );
}
