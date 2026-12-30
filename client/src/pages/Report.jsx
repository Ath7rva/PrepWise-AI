import { useCallback, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ScoreRing, SkillRadar } from "../components/charts";
import { Loading, Problem, Spinner } from "../components/ui";
import { deleteSession, errorMessage, fetchSession } from "../lib/api";
import { formatDate, formatDuration, verdict } from "../lib/format";
import { useLoad } from "../lib/hooks";
import { downloadReport } from "../lib/report";
import { splitFillers } from "../lib/speech";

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

  const { role, difficulty, techStack, company, experienceLevel } = session;
  const fillers = session.questions.reduce((sum, item) => sum + (item.analysis?.fillerCount || 0), 0);
  const facts = [
    ["Answered", `${session.questions.filter((item) => item.answer).length} of ${session.questions.length}`],
    ["Duration", session.durationSeconds > 0 ? formatDuration(session.durationSeconds) : "Not timed"],
    ["Words", session.questions.reduce((sum, item) => sum + (item.analysis?.wordCount || 0), 0)],
    ["Filler words", fillers],
    ...(session.focusMode ? [["Tab switches", session.warningCount]] : []),
  ];

  return (
    <>
      <p><Link className="text-link" to="/sessions">All reports</Link></p>
      <section className="overflow-hidden rounded-2xl bg-stage text-white">
        <div className="grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-[auto_1fr_19rem]">
          <ScoreRing score={session.score} onStage label={verdict(session.score)} />
          <div>
            <h1>Interview report</h1>
            <p className="mt-1.5 text-stage-soft">{role}, {difficulty.toLowerCase()}, {formatDate(session.createdAt)}{session.isSample && ", sample report"}</p>
            <p className="mt-4 max-w-2xl">{session.feedback}</p>
          </div>
          <div className="mx-auto w-full max-w-xs"><SkillRadar onStage skills={skills.map(([label, key]) => ({ label, value: session[key] }))} /></div>
        </div>
        <dl className="flex flex-wrap gap-x-10 gap-y-3 border-t border-stage-line px-6 py-4 sm:px-9">
          {facts.map(([label, value]) => <div key={label} className="flex items-baseline gap-2"><dt className="text-stage-soft">{label}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>)}
        </dl>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn" onClick={download} disabled={saving}>{saving ? <Spinner /> : <Download size={17} />} Download PDF</button>
        <Link className="btn-plain" to="/interview" state={{ role, difficulty, techStack, company, experienceLevel }}><RotateCcw size={16} /> Retake</Link>
        {confirming ? (
          <span className="flex flex-wrap items-center gap-4 pl-2">Delete this report? <button type="button" className="text-link text-pen" onClick={remove}>Delete</button><button type="button" className="text-link" onClick={() => setConfirming(false)}>Cancel</button></span>
        ) : <button type="button" className="text-link px-2" onClick={() => setConfirming(true)}>Delete report</button>}
      </div>
      {problem && <Problem message={problem} />}

      {(session.strengths?.length > 0 || session.improvements?.length > 0 || session.nextPracticePlan?.length > 0) && (
        <section className="sheet grid gap-7 md:grid-cols-3">
          <Points title="Strengths" items={session.strengths} />
          <Points title="Improvements" items={session.improvements} />
          <Points title="Recommended practice" items={session.nextPracticePlan} />
        </section>
      )}

      {session.questions.map((item, index) => (
        <article key={index} className="sheet grid gap-6">
          <div className="flex items-start justify-between gap-6">
            <div><p className="text-sm text-soft">Question {index + 1}{item.followUp && ", follow up"}</p><h2 className="mt-1 text-xl">{item.question}</h2></div>
            <ScoreRing score={item.score} size={64} />
          </div>
          <div className="grid gap-7 lg:grid-cols-[1.2fr_1fr] lg:gap-10">
            <div>
              <h3 className="mb-2">Your answer</h3>
              <p className="leading-relaxed whitespace-pre-line">{item.answer ? splitFillers(item.answer).map((part, position) => (part.filler ? <mark key={position} className="filler" title="Filler word">{part.text}</mark> : part.text)) : "Not answered"}</p>
              <Metrics analysis={item.analysis} />
            </div>
            <div className="grid content-start gap-4 rounded-xl bg-desk p-5 sm:p-6">
              <div><h3 className="mb-2">Evaluation</h3><p>{item.feedback}</p></div>
              <Points title="Strengths" items={item.strengths} />
              <Points title="Gaps" items={item.weaknesses} />
              <Points title="Improvements" items={item.improvements} />
            </div>
          </div>
          {item.betterAnswer && <details className="border-t border-line pt-4"><summary className="min-h-8 font-semibold">Model answer</summary><p className="mt-2 max-w-3xl leading-relaxed">{item.betterAnswer}</p></details>}
        </article>
      ))}
    </>
  );
}

const Points = ({ title, items }) => items?.length > 0 && <div><h3>{title}</h3><ul className="mt-1.5 grid gap-1 text-soft">{items.map((item) => <li key={item}>{item}</li>)}</ul></div>;

/** Delivery metrics from the Python analysis service. */
function Metrics({ analysis }) {
  if (!analysis) return null;
  const rows = [
    ["Words", analysis.wordCount],
    ["Words per sentence", analysis.averageSentenceLength],
    ["Filler words", analysis.fillerCount ? `${analysis.fillerCount} (${analysis.fillers.join(", ")})` : "None"],
    ["Concrete example", analysis.hasExample ? "Yes" : "No"],
  ];
  return (
    <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-4">
      {rows.map(([label, value]) => <div key={label}><dt className="text-sm text-soft">{label}</dt><dd className="font-semibold">{value}</dd></div>)}
    </dl>
  );
}
