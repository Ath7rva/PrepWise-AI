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
      <div className="flex flex-wrap items-center justify-between gap-4"><h1>Interview reports</h1><Link className="btn" to="/interview">New interview <ArrowRight size={18} /></Link></div>
      {data.sessions.length ? (
        <ul className="overflow-hidden rounded-xl border border-line bg-sheet">
          {data.sessions.map((session) => (
            <li key={session._id} className="border-line not-first:border-t">
              <Link to={`/sessions/${session._id}`} className="grid grid-cols-[auto_1fr] items-center gap-x-5 px-5 py-4 hover:bg-desk sm:grid-cols-[auto_1.6fr_1fr_1fr] sm:px-7">
                <ScoreRing score={session.score} size={56} />
                <span><b className="font-semibold">{session.role}</b><span className="block text-sm text-soft">{session.difficulty}{session.isSample && ", sample report"}</span></span>
                <span className="text-soft max-sm:hidden">{verdict(session.score)}<span className="block text-sm">{session.questionCount} questions{session.durationSeconds > 0 && `, ${formatDuration(session.durationSeconds)}`}</span></span>
                <span className="text-right text-soft max-sm:col-start-2 max-sm:text-left max-sm:text-sm">{formatDate(session.createdAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="sheet">No reports yet. Complete an interview to generate your first report.</p>}
    </>
  );
}
