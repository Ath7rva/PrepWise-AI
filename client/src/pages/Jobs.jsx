import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import Chair from "../components/Chair";
import { roundColors } from "../lib/rounds";
import { Loading, Problem } from "../components/ui";
import { fetchJobs } from "../lib/api";
import { countdown } from "../lib/format";
import { useLoad } from "../lib/hooks";

export default function Jobs() {
  const { data, error, retry } = useLoad(fetchJobs);
  if (error) return <Problem message={error} onRetry={retry} />;
  if (!data) return <Loading label="Loading jobs" />;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1>Jobs</h1><p className="mt-1.5 text-soft">One preparation plan for every job you apply to.</p></div>
        <Link className="btn" to="/jobs/new"><Plus size={18} /> Add a job</Link>
      </div>
      {data.jobs.length ? (
        <ul className="rows">
          {data.jobs.map((job) => (
            <li key={job._id}>
              <Link to={`/jobs/${job._id}`} className="grid items-center gap-x-6 gap-y-3 py-5 hover:bg-mist sm:grid-cols-[1fr_auto_5rem] sm:px-3">
                <span><b className="text-lg font-semibold">{job.role}</b><span className="block text-soft">{job.company || "Company not set"}{job.interviewDate && `, ${countdown(job.interviewDate).toLowerCase()}`}{job.isSample && ", sample"}</span></span>
                <span className="flex gap-1.5">{job.rounds.map((round) => <span key={round.key} title={round.title} className={`grid size-12 place-items-center rounded-lg ${round.best === null ? "bg-mist opacity-60 grayscale" : roundColors[round.type]}`}><Chair type={round.type} className="h-8" /></span>)}</span>
                <span className="sm:text-right"><b className="display text-3xl">{job.readiness}%</b><span className="block text-sm text-soft">ready</span></span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <section className="grid items-center gap-6 rounded-2xl bg-[#ffedb5] p-7 text-[#16171d] sm:grid-cols-[1fr_auto] sm:p-10">
          <div><h2 className="text-2xl">Add the first job you want to prepare for</h2><p className="mt-2 max-w-md">Paste the job post. You get the rounds to expect, the skills they will test, and a score that shows when you are ready.</p></div>
          <Chair type="behavioural" className="h-36" />
        </section>
      )}
    </>
  );
}
