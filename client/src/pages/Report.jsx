import { useCallback, useState } from "react";
import { Download } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Loading, Problem, Spinner } from "../components/ui";
import { deleteSession, errorMessage, fetchSession } from "../lib/api";
import { formatDate, formatDuration, scoreColor, verdict } from "../lib/format";
import { useLoad } from "../lib/hooks";
import { downloadReport } from "../lib/report";

const skills = [["Technical", "technicalScore"], ["Communication", "communicationScore"], ["Structure", "confidenceScore"], ["Problem solving", "problemSolvingScore"]];

export default function Report() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, retry } = useLoad(useCallback(() => fetchSession(id), [id]));
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState("");
  if (error) return <><Problem message={error} onRetry={retry} /><p><Link className="text-link" to="/sessions">All reports</Link></p></>;
  if (!data) return <Loading label="Opening the report" />;
  const { session } = data;

  const download = async () => {
    setSaving(true);
    setProblem("");
    try {
      await downloadReport(session);
    } catch {
      setProblem("The PDF could not be created. Please try again.");
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    try {
      await deleteSession(id);
      navigate("/sessions", { replace: true });
    } catch (failure) {
      setProblem(errorMessage(failure));
    }
  };

  return (
    <>
      <p><Link className="text-link" to="/sessions">All reports</Link></p>
      <section className="grid gap-6 md:grid-cols-[1fr_auto] md:gap-14">
        <div className="grid content-start gap-3">
          <h1>Interview report</h1>
          <p className="text-soft">{session.role}, {session.difficulty.toLowerCase()}, {formatDate(session.createdAt)}{session.durationSeconds > 0 && `, ${formatDuration(session.durationSeconds)}`}{session.isSample && ", sample report"}</p>
          <p className="max-w-2xl text-lg">{session.feedback}</p>
          {session.focusMode && <p className="text-soft">Proctored mode. Tab switches: {session.warningCount}</p>}
        </div>
        <p className="flex items-baseline gap-2 md:block md:text-right"><b className={`font-display text-7xl leading-none md:text-8xl ${scoreColor(session.score)}`}>{session.score}</b><span className="text-soft md:block">out of 100, {verdict(session.score).toLowerCase()}</span></p>
      </section>

      <dl className="grid grid-cols-2 gap-5 sm:grid-cols-4">
        {skills.map(([label, key]) => <div key={key} className="border-t-2 border-ink pt-2"><dt className="text-soft">{label}</dt><dd className={`font-display text-3xl font-bold ${scoreColor(session[key])}`}>{session[key]}</dd></div>)}
      </dl>

      {problem && <Problem message={problem} />}

      {session.questions.map((item, index) => (
        <article key={index} className="sheet grid gap-5">
          <div className="flex items-start justify-between gap-6"><h2>{index + 1}. {item.question}</h2><p className={`font-display text-3xl font-bold ${scoreColor(item.score)}`} aria-label={`Score ${item.score}`}>{item.score}</p></div>
          <div className="grid gap-6 md:grid-cols-[1.15fr_1fr] md:gap-10">
            <div><h3 className="mb-1 text-soft">Your answer</h3><p className="font-serif text-lg leading-relaxed whitespace-pre-line">{item.answer || "Not answered"}</p><Metrics analysis={item.analysis} /></div>
            <div className="border-l-2 border-line pl-5">
              <h3 className="mb-1 text-soft">Evaluation</h3>
              <p>{item.feedback}</p>
              <Points title="Strengths" items={item.strengths} />
              <Points title="Gaps" items={item.weaknesses} />
              <Points title="Improvements" items={item.improvements} />
            </div>
          </div>
          {item.betterAnswer && <details className="border-t border-line pt-4"><summary className="min-h-8 font-semibold">Model answer</summary><p className="mt-2 max-w-3xl font-serif text-lg leading-relaxed">{item.betterAnswer}</p></details>}
        </article>
      ))}

      {session.nextPracticePlan?.length > 0 && <section><h2>Recommended practice</h2><ol className="mt-3 grid list-decimal gap-1.5 pl-6">{session.nextPracticePlan.map((item) => <li key={item}>{item}</li>)}</ol></section>}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn" onClick={download} disabled={saving}>{saving ? <Spinner /> : <Download size={17} />} Download PDF</button>
        <Link className="btn-plain" to="/interview">New interview</Link>
        {confirming ? (
          <span className="flex flex-wrap items-center gap-4 pl-2">Delete this report? <button type="button" className="text-link text-pen" onClick={remove}>Delete</button><button type="button" className="text-link" onClick={() => setConfirming(false)}>Cancel</button></span>
        ) : <button type="button" className="text-link px-2" onClick={() => setConfirming(true)}>Delete report</button>}
      </div>
    </>
  );
}

const Points = ({ title, items }) => items?.length > 0 && <div className="mt-3"><h3>{title}</h3><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></div>;

/** Delivery metrics from the Python analysis service. */
function Metrics({ analysis }) {
  if (!analysis) return null;
  const rows = [
    ["Words", analysis.wordCount],
    ["Words per sentence", analysis.averageSentenceLength],
    ["Filler words", analysis.fillerCount ? `${analysis.fillerCount} (${analysis.fillers.join(", ")})` : "None"],
    ...(analysis.termsTotal ? [["Question keywords used", `${analysis.termsCovered} of ${analysis.termsTotal}`]] : []),
    ["Concrete example", analysis.hasExample ? "Yes" : "No"],
  ];
  return (
    <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-3">
      {rows.map(([label, value]) => <div key={label}><dt className="text-sm text-soft">{label}</dt><dd className="font-semibold">{value}</dd></div>)}
    </dl>
  );
}
