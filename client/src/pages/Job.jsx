import { useState } from "react";
import { Check, Minus, X } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Rounds from "../components/Rounds";
import { Loading, Problem } from "../components/ui";
import { deleteJob, errorMessage, fetchJob, updateJob } from "../lib/api";
import { countdown } from "../lib/format";
import { useLoad } from "../lib/hooks";

const statuses = {
  strong: ["Covered", Check, "text-pass"],
  partial: ["Needs proof", Minus, "text-warn"],
  missing: ["Missing", X, "text-pen"],
};

export default function Job() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, retry } = useLoad(fetchJob, id);
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState("");
  if (error) return <Problem message={error} onRetry={retry} />;
  if (!data) return <Loading label="Loading the plan" />;
  const { job } = data;
  const act = (action, done) => async () => {
    setProblem("");
    try {
      await action();
      done();
    } catch (failure) {
      setProblem(errorMessage(failure));
    }
  };
  const setDate = ({ target }) => act(() => updateJob(id, { interviewDate: target.value || null }), retry)();

  return (
    <>
      <p><Link className="text-link" to="/jobs">All jobs</Link></p>
      <header className="grid items-end gap-6 sm:grid-cols-[1fr_auto]">
        <div>
          <h1>{job.role}{job.company && ` at ${job.company}`}</h1>
          <p className="mt-3 max-w-2xl text-lg text-soft">{job.summary}</p>
        </div>
        <div className="sm:text-right"><p className="display text-6xl text-brand">{job.readiness}%</p><p className="text-soft">ready, from your best score in each round</p></div>
      </header>

      <section className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2>Interview rounds</h2>
          <label className="flex items-center gap-3 text-soft">{job.interviewDate ? countdown(job.interviewDate) : "Interview date"}<input type="date" className="input w-auto! min-h-10!" defaultValue={job.interviewDate?.slice(0, 10) || ""} onChange={setDate} aria-label="Interview date" /></label>
        </div>
        <Rounds job={job} />
      </section>

      <div className="grid gap-10 md:grid-cols-[1.5fr_1fr]">
        <section>
          <h2 className="mb-3">{job.usedResume ? "Your resume against this job" : "Skills this job asks for"}</h2>
          <ul className="rows">
            {job.skills.map((skill) => {
              const [label, Icon, color] = statuses[skill.status] || [];
              return (
                <li key={skill.name} className="grid grid-cols-[1fr_auto] gap-x-4 py-3">
                  <b className="font-semibold">{skill.name}</b>
                  {label && <span className={`flex items-center gap-1.5 font-medium ${color}`}><Icon size={16} aria-hidden="true" /> {label}</span>}
                  <span className="col-span-full text-soft">{skill.note}</span>
                </li>
              );
            })}
          </ul>
          {!job.usedResume && <p className="mt-3 text-soft"><Link className="text-link" to="/account">Add your resume</Link> and create the plan again to see which skills it covers.</p>}
        </section>
        <section className="grid content-start gap-3">
          <h2>Also prepare</h2>
          {job.coding && <Link to="/coding" className="rounded-xl bg-mist p-5 hover:bg-tint"><b className="font-semibold">Coding round</b><span className="block text-soft">Solve timed problems in JavaScript or Python.</span></Link>}
          <Link to="/practice" className="rounded-xl bg-mist p-5 hover:bg-tint"><b className="font-semibold">Single questions</b><span className="block text-soft">Short practice with feedback on one answer.</span></Link>
        </section>
      </div>

      {problem && <Problem message={problem} />}
      <p>{confirming ? <span className="flex gap-4">Delete this plan? Your reports stay. <button type="button" className="text-link text-pen" onClick={act(() => deleteJob(id), () => navigate("/jobs"))}>Delete</button><button type="button" className="text-link" onClick={() => setConfirming(false)}>Cancel</button></span> : <button type="button" className="text-link text-soft" onClick={() => setConfirming(true)}>Delete this job</button>}</p>
    </>
  );
}
