import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ScoreRing } from "../components/charts";
import { Loading, Problem } from "../components/ui";
import { fetchSessions } from "../lib/api";
import { formatDate, formatDuration, verdict } from "../lib/format";
import { useLoad } from "../lib/hooks";

export default function Sessions() {
  const { data, error, retry } = useLoad(fetchSessions);
  if (error) return <Problem message={error} onRetry={retry} />;
  if (!data) return <Loading label="Loading reports" />;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4"><div><h1>Interviews</h1><p className="mt-1.5 text-soft">Every interview you have taken, with its full report.</p></div><Link className="btn" to="/interview">New interview <ArrowRight size={18} /></Link></div>
      {data.sessions.length ? (
        <ul className="rows">
          {data.sessions.map((session) => (
            <li key={session._id} >
              <Link to={`/sessions/${session._id}`} className="grid grid-cols-[auto_1fr] items-center gap-x-5 py-4 hover:bg-mist sm:grid-cols-[auto_1.6fr_1fr_1fr] sm:px-3">
                <ScoreRing score={session.score} size={56} />
                <span><b className="font-semibold">{session.role}</b><span className="block text-sm text-soft">{session.roundTitle ? `${session.roundTitle} round${session.company ? ` at ${session.company}` : ""}` : session.difficulty}{session.isSample && ", sample report"}</span></span>
                <span className="text-soft max-sm:hidden">{verdict(session.score)}<span className="block text-sm">{session.questionCount} questions{session.durationSeconds > 0 && `, ${formatDuration(session.durationSeconds)}`}</span></span>
                <span className="text-right text-soft max-sm:col-start-2 max-sm:text-left max-sm:text-sm">{formatDate(session.createdAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="sheet">No interviews yet. Start one, or <Link className="text-link" to="/jobs/new">add a job</Link> to practise all of its rounds.</p>}
    </>
  );
}
