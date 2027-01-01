import { useState } from "react";
import { Mic, Square } from "lucide-react";
import { Loading, Problem, Spinner } from "../components/ui";
import { questions, topics } from "../data/questions";
import { errorMessage, fetchPractice, sendAttempt } from "../lib/api";
import { scoreColor } from "../lib/format";
import { useDictation, useLoad } from "../lib/hooks";

export default function Practice() {
  const { data, error, retry } = useLoad(fetchPractice);
  const [topic, setTopic] = useState("");
  const [selected, setSelected] = useState("");
  const [stale, setStale] = useState(false);
  const [fresh, setFresh] = useState({});
  if (error) return <Problem message={error} onRetry={retry} />;
  if (!data) return <Loading label="Loading questions" />;

  const current = topic || (data.retry.length ? "Retry" : topics[0]);
  const best = { ...data.best };
  for (const [question, score] of Object.entries(fresh)) best[question] = Math.max(score, best[question] ?? 0);
  const rows = current === "Retry" ? data.retry.map((item) => ({ ...item, detail: `${item.role} interview` })) : questions.filter((item) => item.topic === current).map((item) => ({ ...item, detail: item.level, score: best[item.question] }));
  const open = rows.some((row) => row.question === selected) ? selected : "";
  // The retry list reloads when a question is closed, so its feedback stays on screen until then.
  const select = (question) => {
    setSelected(question);
    if (stale) retry();
    setStale(false);
  };
  const practised = questions.filter((item) => best[item.question] !== undefined).length;

  return (
    <>
      <div><h1>Questions</h1><p className="mt-1.5 text-soft">Answer one question and get feedback in seconds. {practised} of {questions.length} practised.</p></div>
      <div className="flex gap-1 overflow-x-auto border-b border-line" role="tablist" aria-label="Topics">
        {[...(data.retry.length ? ["Retry"] : []), ...topics].map((name) => (
          <button key={name} type="button" role="tab" aria-selected={current === name} onClick={() => { setTopic(name); select(""); }} className="-mb-px shrink-0 border-b-2 border-transparent px-3 py-2.5 font-medium text-soft hover:text-ink aria-selected:border-brand aria-selected:text-brand">{name}{name === "Retry" && ` (${data.retry.length})`}</button>
        ))}
      </div>
      {current === "Retry" && <p className="-mt-3 text-soft">Interview answers that scored under 60. Reach 70 to clear a question from this list.</p>}
      <ul className="rows -mt-2">
        {rows.map((row) => (
          <li key={row.question}>
            <button type="button" aria-expanded={open === row.question} onClick={() => select(open === row.question ? "" : row.question)} className="grid w-full grid-cols-[1fr_auto] items-center gap-6 py-4 text-left hover:text-brand">
              <span><span className="text-lg font-medium">{row.question}</span><span className="block text-sm text-soft">{row.detail}</span></span>
              {row.score === undefined ? <span className="text-sm text-soft">Not tried</span> : <b className={`display text-3xl ${scoreColor(row.score)}`}>{row.score}</b>}
            </button>
            {open === row.question && <Drill question={row.question} onDone={(score) => { setFresh((scores) => ({ ...scores, [row.question]: Math.max(score, scores[row.question] ?? 0) })); setStale(true); }} />}
          </li>
        ))}
      </ul>
    </>
  );
}

function Drill({ question, onDone }) {
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dictation = useDictation(setAnswer);

  const submit = async (event) => {
    event.preventDefault();
    dictation.stop();
    setBusy(true);
    setError("");
    try {
      const { attempt } = await sendAttempt({ question, answer });
      setResult(attempt);
      onDone(attempt.score);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mb-6 grid gap-6 rounded-xl bg-mist p-5 sm:p-6 lg:grid-cols-2">
      <form onSubmit={submit} className="grid content-start gap-3">
        <textarea className="input text-lg" rows={7} value={answer} onChange={(event) => setAnswer(event.target.value)} readOnly={dictation.listening} maxLength={6000} aria-label="Your answer" placeholder="Answer as you would in the interview" />
        {(error || dictation.error) && <Problem message={error || dictation.error} />}
        <div className="flex flex-wrap gap-3">
          <button className="btn" disabled={busy || answer.trim().length < 10}>{busy ? <><Spinner /> Checking</> : result ? "Check again" : "Get feedback"}</button>
          {dictation.supported && <button type="button" className="btn-plain" aria-pressed={dictation.listening} onClick={() => (dictation.listening ? dictation.stop() : dictation.start(answer))}>{dictation.listening ? <><Square size={14} className="fill-current" /> Stop</> : <><Mic size={17} /> Speak</>}</button>}
        </div>
      </form>
      {result ? (
        <div className="grid content-start gap-4" role="status">
          <div className="flex items-start gap-4"><b className={`display text-5xl ${scoreColor(result.score)}`}>{result.score}</b><p className="pt-1">{result.feedback}</p></div>
          {result.strengths.length > 0 && <div><h3>Strengths</h3><ul className="text-soft">{result.strengths.map((item) => <li key={item}>{item}</li>)}</ul></div>}
          {result.gaps.length > 0 && <div><h3>Gaps</h3><ul className="text-soft">{result.gaps.map((item) => <li key={item}>{item}</li>)}</ul></div>}
          <details><summary className="font-semibold">Model answer</summary><p className="mt-2">{result.betterAnswer}</p></details>
        </div>
      ) : <p className="self-center text-center text-soft max-lg:hidden">Your score and feedback appear here.</p>}
    </div>
  );
}
