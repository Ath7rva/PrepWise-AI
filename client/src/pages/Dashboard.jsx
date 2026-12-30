import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { Loading, Problem } from "../components/ui";
import { fetchSummary, getUser } from "../lib/api";
import { scoreColor, verdict } from "../lib/format";
import { useLoad } from "../lib/hooks";

const TrendChart = lazy(() => import("../components/TrendChart"));

export default function Dashboard() {
  const user = getUser();
  const { data, error, retry } = useLoad(fetchSummary);
  if (error) return <Problem message={error} onRetry={retry} />;
  if (!data) return <Loading label="Loading your overview" />;

  if (!data.total) {
    return (
      <section className="sheet grid justify-items-start gap-4 sm:p-12">
        <h1>Welcome, {user.name.split(" ")[0]}</h1>
        <p className="max-w-xl text-soft">Take one short interview and this page fills with your scores. Three questions take about five minutes.</p>
        <Link className="btn" to="/interview">Start your first interview</Link>
      </section>
    );
  }

  const latest = data.trend.at(-1);
  const change = data.trend.length > 1 ? latest.score - data.trend[0].score : 0;
  const skills = [...data.skills].sort((a, b) => a.average - b.average);

  return (
    <>
      <section className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-end">
        <div className="grid justify-items-start gap-4">
          <h1>{verdict(latest.score)}</h1>
          <p className="max-w-lg text-lg text-soft">
            Your last session, {latest.role}, scored {latest.score}.
            {change > 0 && ` That is ${change} points above your first.`}
            {change < 0 && ` That is ${-change} points below your first.`}
            {" "}{data.weakest.label} is holding you back most, at {data.weakest.average} on average.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className="btn" to="/interview" state={{ practiceMode: "weak-area" }}>Practise {data.weakest.label.toLowerCase()}</Link>
            <Link className="btn-plain" to="/interview">New interview</Link>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-4 md:justify-self-end">
          {[["Sessions", data.total], ["Average", data.averageScore], ["Best", data.bestScore]].map(([label, value]) => (
            <div key={label} className="border-t-2 border-ink pt-2 md:w-24"><dt className="text-soft">{label}</dt><dd className="font-display text-3xl font-bold">{value}</dd></div>
          ))}
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="sheet">
          <h2>Score by session</h2>
          {data.trend.length > 1 ? (
            <Suspense fallback={<div className="h-64" />}><TrendChart points={data.trend} /></Suspense>
          ) : <p className="mt-3 text-soft">Finish one more session to see a trend.</p>}
        </section>
        <section className="sheet grid content-start gap-5">
          <h2>Skills, weakest first</h2>
          {skills.map((skill) => (
            <div key={skill.key}>
              <p className="flex justify-between"><span>{skill.label}</span><b className={scoreColor(skill.average)}>{skill.average}</b></p>
              <div className="mt-1.5 h-2 bg-desk"><div className="h-full bg-ink" style={{ width: `${skill.average}%` }} /></div>
            </div>
          ))}
          <p><Link className="text-link" to="/sessions">Read the notes from each session</Link></p>
        </section>
      </div>
    </>
  );
}
