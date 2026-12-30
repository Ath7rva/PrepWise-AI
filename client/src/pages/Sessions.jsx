import { Link } from "react-router-dom";
import { Loading, Problem } from "../components/ui";
import { fetchSessions } from "../lib/api";
import { formatDate, scoreColor } from "../lib/format";
import { useLoad } from "../lib/hooks";

export default function Sessions() {
  const { data, error, retry } = useLoad(fetchSessions);
  if (error) return <Problem message={error} onRetry={retry} />;
  if (!data) return <Loading label="Loading reports" />;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4"><h1>Interview reports</h1><Link className="btn" to="/interview">New interview</Link></div>
      {data.sessions.length ? (
        <ul className="overflow-hidden rounded-lg border border-line bg-sheet">
          {data.sessions.map((session) => (
            <li key={session._id} className="border-line not-first:border-t">
              <Link to={`/sessions/${session._id}`} className="grid grid-cols-[4rem_1fr] items-center gap-4 px-5 py-4 hover:bg-desk sm:px-8">
                <span className={`font-display text-3xl font-bold ${scoreColor(session.score)}`}>{session.score}</span>
                <span>
                  <b className="font-display text-lg">{session.role}</b>
                  <span className="block text-soft">{session.difficulty}, {session.questionCount} {session.questionCount === 1 ? "question" : "questions"}, {formatDate(session.createdAt)}{session.isSample && ", sample report"}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="sheet">No reports yet. Complete an interview to generate your first report.</p>}
    </>
  );
}
