import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import Chair from "../components/Chair";
import { ScoreRing } from "../components/charts";
import Rounds from "../components/Rounds";
import { Loading, Problem, Spinner } from "../components/ui";
import { problems } from "../data/problems";
import { clearSamples, errorMessage, fetchHome, fetchPractice, getUser, loadSamples } from "../lib/api";
import { countdown, daysUntil, formatDate } from "../lib/format";
import { useLoad } from "../lib/hooks";

const loadAll = () => Promise.all([fetchHome(), fetchPractice()]).then(([home, practice]) => ({ ...home, ...practice }));

/** The job with the closest upcoming interview, or the newest one. */
const currentJob = (jobs) => {
  const dated = jobs.filter((job) => job.interviewDate && daysUntil(job.interviewDate) >= 0).sort((a, b) => a.interviewDate.localeCompare(b.interviewDate));
  return dated[0] || jobs[0];
};

export default function Dashboard() {
  const user = getUser();
  const { data, error, retry } = useLoad(loadAll);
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
    }
    setBusy(false);
  };
  if (error) return <Problem message={error} onRetry={retry} />;
  if (!data) return <Loading label="Loading your plan" />;

  const title = <h1>{user.isDemo ? "Welcome to PrepWise" : `Hello, ${user.name.split(" ")[0]}`}</h1>;
  const empty = !data.jobs.length && !data.activity.length && !data.interviews;
  if (empty) {
    return (
      <>
        {title}
        <section className="grid items-center gap-6 overflow-hidden rounded-2xl bg-[#1b4dff] p-7 text-white sm:grid-cols-[1fr_auto] sm:p-10">
          <div className="grid justify-items-start gap-4">
            <h2 className="display text-4xl sm:text-5xl">Which job are you preparing for?</h2>
            <p className="max-w-lg text-lg">Paste the job post. PrepWise plans the interview rounds, checks your resume against it and tracks how ready you are.</p>
            <Link className="inline-flex min-h-12 items-center rounded-lg bg-[#ffdf7e] px-6 font-semibold text-[#16171d] hover:brightness-105" to="/jobs/new">Add a job</Link>
          </div>
          <Chair type="technical" flip className="h-48 max-sm:hidden" />
        </section>
        <section>
          <h2 className="mb-3">Or start with something small</h2>
          <ul className="rows">
            <Step to="/interview" title="Take a quick interview" text="Three spoken questions for any role, about five minutes." />
            <Step to="/coding/first-unique" title="Solve a coding problem" text="Write JavaScript or Python and get a code review." />
            <Step to="/practice" title="Answer one question" text="Feedback on a single answer in seconds." />
          </ul>
        </section>
        {user.isDemo && <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-soft">Want to see it with data first? <button type="button" className="btn-plain text-ink" disabled={busy} onClick={change(loadSamples)}>{busy && <Spinner />} Load sample data</button></p>}
        {problem && <Problem message={problem} />}
      </>
    );
  }

  const job = currentJob(data.jobs);
  const round = job?.rounds.find((item) => item.best === null);
  const unsolved = problems.find(({ id }) => data.coding[id] && !data.coding[id].solved) || problems.find(({ id }) => !data.coding[id]);
  const steps = [
    round && { to: "/interview", state: { job: { id: job._id, role: job.role, company: job.company, level: job.level }, round }, title: `Take the ${round.title.toLowerCase()} round`, text: `${job.role}${job.company ? ` at ${job.company}` : ""}` },
    data.retry.length && { to: "/practice", title: `Fix ${data.retry.length} weak ${data.retry.length === 1 ? "answer" : "answers"}`, text: data.retry[0].question },
    unsolved && { to: `/coding/${unsolved.id}`, title: `${data.coding[unsolved.id] ? "Finish" : "Solve"} ${unsolved.title.toLowerCase()}`, text: `${unsolved.level} coding problem` },
    !job && { to: "/jobs/new", title: "Add the job you are preparing for", text: "Get its interview rounds and a readiness score" },
  ].filter(Boolean);
  const stats = [["Interviews", data.interviews], ["Average score", data.interviews ? data.averageScore : "None"], ["Questions answered", data.questionsAnswered], ["Problems solved", data.problemsSolved]];

  return (
    <>
      {data.hasSamples && (
        <p className="-mb-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg bg-tint px-4 py-3">
          <span><b>Showing sample data.</b> Example jobs and interviews are included.</span>
          <button type="button" className="text-link" disabled={busy} onClick={change(clearSamples)}>Remove sample data</button>
        </p>
      )}
      {problem && <Problem message={problem} />}

      {job ? (
        <section className="grid gap-5">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div>
              <p className="text-soft">{job.interviewDate ? countdown(job.interviewDate) : "Preparing for"}</p>
              <h1 className="mt-1"><Link to={`/jobs/${job._id}`} className="hover:underline">{job.role}{job.company && ` at ${job.company}`}</Link></h1>
            </div>
            <p className="flex items-baseline gap-2"><b className="display text-5xl text-brand">{job.readiness}%</b> <span className="text-soft">ready</span></p>
          </div>
          <Rounds job={job} />
        </section>
      ) : title}

      <div className="grid gap-10 md:grid-cols-[1.5fr_1fr]">
        <section>
          <h2 className="mb-3">Next up</h2>
          <ul className="rows">{steps.map((step) => <Step key={step.title} {...step} />)}</ul>
        </section>
        <section>
          <h2 className="mb-3">Practice days</h2>
          <Activity dates={data.activity} />
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4">{stats.map(([label, value]) => <div key={label}><dd className="display text-3xl">{value}</dd><dt className="text-sm text-soft">{label}</dt></div>)}</dl>
        </section>
      </div>

      {data.trend.length > 0 && (
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr]">
          <section>
            <div className="mb-3 flex items-baseline justify-between"><h2>Recent interviews</h2><Link className="text-link" to="/sessions">See all</Link></div>
            <ul className="rows">
              {data.trend.slice(-4).reverse().map((item) => (
                <li key={item.id}><Link to={`/sessions/${item.id}`} className="grid grid-cols-[auto_1fr_auto] items-center gap-4 py-3 hover:bg-mist"><ScoreRing score={item.score} size={46} /><b className="font-semibold">{item.role}</b><span className="text-soft">{formatDate(item.date)}</span></Link></li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="mb-4">Skills</h2>
            <div className="grid gap-4">{[...data.skills].sort((a, b) => a.average - b.average).map(({ key, label, average }) => <div key={key}><p className="flex justify-between"><span>{label}</span><b className="tabular-nums">{average}</b></p><div className="mt-1.5 h-2 rounded-full bg-mist"><div className="h-full rounded-full bg-brand" style={{ width: `${average}%` }} /></div></div>)}</div>
          </section>
        </div>
      )}
    </>
  );
}

const Step = ({ to, state, title, text }) => (
  <li><Link to={to} state={state} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3.5"><span><b className="text-lg font-semibold group-hover:text-brand">{title}</b><span className="block truncate text-soft">{text}</span></span><ChevronRight size={20} className="text-soft group-hover:text-brand" aria-hidden="true" /></Link></li>
);

const WEEKS = 15;

/** One square per day. Darker squares had more practice. */
function Activity({ dates }) {
  const counts = {};
  for (const date of dates) {
    const day = new Date(date).toDateString();
    counts[day] = (counts[day] || 0) + 1;
  }
  const today = new Date();
  const first = new Date(today);
  first.setDate(today.getDate() - today.getDay() - (WEEKS - 1) * 7);
  const days = Array.from({ length: WEEKS * 7 }, (_, index) => {
    const day = new Date(first);
    day.setDate(first.getDate() + index);
    return day;
  });
  const active = Object.keys(counts).length;
  return (
    <div role="img" aria-label={`Practised on ${active} ${active === 1 ? "day" : "days"} in the last ${WEEKS} weeks`} className="grid grid-flow-col grid-rows-7 gap-1">
      {days.map((day) => {
        const count = counts[day.toDateString()] || 0;
        const shade = day > today ? "invisible" : count === 0 ? "bg-mist" : count === 1 ? "bg-brand/45" : "bg-brand";
        return <span key={day.toDateString()} title={`${formatDate(day)}: ${count}`} className={`aspect-square rounded-[3px] ${shade}`} />;
      })}
    </div>
  );
}
