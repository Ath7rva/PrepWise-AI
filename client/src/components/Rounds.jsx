import { Link } from "react-router-dom";
import Chair from "./Chair";
import { roundColors } from "../lib/rounds";

/** The interview rounds of a job. Each tile starts the round, or repeats it once it has a score. */
export default function Rounds({ job }) {
  const next = job.rounds.find((round) => round.best === null);
  return (
    <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
      {job.rounds.map((round, index) => (
        <li key={round.key} className={`flex flex-col overflow-hidden rounded-xl text-[#16171d] ${roundColors[round.type]}`}>
          <div className="flex items-end justify-between px-4 pt-4">
            <Chair type={round.type} className="h-20 sm:h-24" />
            {round.best !== null && <Link to={`/sessions/${round.sessionId}`} className="text-right leading-none" aria-label={`Best score ${round.best}, open the report`}><b className="display block text-4xl">{round.best}</b><span className="text-sm underline underline-offset-2">Report</span></Link>}
          </div>
          <div className="flex flex-1 flex-col gap-1 p-4">
            <h3 className="text-lg">{index + 1}. {round.title}</h3>
            {round.focus && <p className="mb-4 text-sm leading-snug">{round.focus}</p>}
            <Link to="/interview" state={{ job: { id: job._id, role: job.role, company: job.company, level: job.level }, round }} className={`mt-auto inline-flex min-h-10 items-center justify-center rounded-lg px-3 font-semibold ${round === next ? "bg-[#16171d] text-white" : "bg-white/70 hover:bg-white"}`}>{round.best === null ? "Start round" : "Try again"}</Link>
          </div>
        </li>
      ))}
    </ol>
  );
}
