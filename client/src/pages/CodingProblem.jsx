import { useEffect, useState } from "react";
import CodeMirror, { EditorView } from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { Check, Play, X } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Problem, Spinner } from "../components/ui";
import { functionName, problems, starter } from "../data/problems";
import { errorMessage, sendSubmission } from "../lib/api";
import { clock, scoreColor } from "../lib/format";
import { runTests } from "../lib/runner";

const languages = { javascript: ["JavaScript", javascript()], python: ["Python", python()] };
const draftKey = (id, language) => `code:${id}:${language}`;
const readDraft = (problem, language) => localStorage.getItem(draftKey(problem.id, language)) || starter(problem, language);
const show = (value) => JSON.stringify(value);

export default function CodingProblem() {
  const { id } = useParams();
  const problem = problems.find((item) => item.id === id);
  return problem ? <Workspace key={id} problem={problem} /> : <Navigate to="/coding" replace />;
}

function Workspace({ problem }) {
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(() => readDraft(problem, "javascript"));
  const [results, setResults] = useState(null);
  const [review, setReview] = useState(null);
  const [busy, setBusy] = useState(""); // "run" or "submit"
  const [error, setError] = useState("");
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(startedAt);
  const dark = document.documentElement.classList.contains("dark");
  const next = problems[(problems.indexOf(problem) + 1) % problems.length];

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const edit = (value) => {
    setCode(value);
    localStorage.setItem(draftKey(problem.id, language), value);
  };
  const choose = (value) => {
    setLanguage(value);
    setCode(readDraft(problem, value));
    setResults(null);
    setReview(null);
  };
  const run = async () => {
    setBusy("run");
    setError("");
    setReview(null);
    setResults(await runTests(problem, language, code));
    setBusy("");
  };
  const submit = async () => {
    setBusy("submit");
    setError("");
    const outcome = await runTests(problem, language, code);
    setResults(outcome);
    try {
      const { submission } = await sendSubmission({ problem: problem.id, title: problem.title, statement: problem.statement, language, code, passed: outcome.filter((item) => item.passed).length, total: outcome.length });
      setReview(submission);
    } catch (failure) {
      setError(errorMessage(failure));
    }
    setBusy("");
  };
  const passed = results?.filter((item) => item.passed).length;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2"><Link className="text-link" to="/coding">All problems</Link><span className="ml-auto text-soft">Time {clock(Math.round((now - startedAt) / 1000))}</span></div>
      <div className="-mt-3 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <section className="grid content-start gap-5">
          <div><h1>{problem.title}</h1><p className="mt-2 text-soft">{problem.level}, {problem.topic.toLowerCase()}</p></div>
          <p className="text-lg">{problem.statement}</p>
          <ul className="list-disc pl-5 text-soft">{problem.notes.map((note) => <li key={note}>{note}</li>)}</ul>
          {problem.tests.slice(0, 2).map(([args, expected]) => (
            <pre key={show(args)} className="overflow-x-auto rounded-lg bg-mist px-4 py-3 font-mono text-sm whitespace-pre-wrap">{functionName(problem, language)}({args.map(show).join(", ")}){"\n"}<span className="text-soft">returns</span> {show(expected)}</pre>
          ))}
          {review && (
            <div className="grid gap-4 border-t border-line pt-5" role="status">
              <div className="flex items-start gap-4"><b className={`display text-5xl ${scoreColor(review.score)}`}>{review.score}</b><div><h2>Code review</h2><p className="mt-1">{review.summary}</p></div></div>
              <dl className="grid grid-cols-2 gap-3"><div><dt className="text-sm text-soft">Time</dt><dd className="font-mono font-semibold">{review.time}</dd></div><div><dt className="text-sm text-soft">Space</dt><dd className="font-mono font-semibold">{review.space}</dd></div></dl>
              {review.strengths.length > 0 && <div><h3>Strengths</h3><ul className="text-soft">{review.strengths.map((item) => <li key={item}>{item}</li>)}</ul></div>}
              {review.improvements.length > 0 && <div><h3>Improvements</h3><ul className="text-soft">{review.improvements.map((item) => <li key={item}>{item}</li>)}</ul></div>}
              {review.followUp && <p className="rounded-lg bg-tint px-4 py-3"><b className="block">The interviewer would ask next</b>{review.followUp}</p>}
              <p><Link className="btn-plain" to={`/coding/${next.id}`}>Next: {next.title}</Link></p>
            </div>
          )}
        </section>

        <section className="grid min-w-0 content-start gap-4">
          <div className="overflow-hidden rounded-xl border border-line">
            <div className="flex items-center justify-between border-b border-line bg-mist px-2 py-1.5">
              <div className="flex gap-1" role="radiogroup" aria-label="Language">{Object.entries(languages).map(([key, [label]]) => <button key={key} type="button" role="radio" aria-checked={language === key} onClick={() => choose(key)} disabled={Boolean(busy)} className="min-h-9 rounded-md px-3 font-medium text-soft aria-checked:bg-sheet aria-checked:text-ink">{label}</button>)}</div>
              <button type="button" className="px-3 text-sm font-medium text-soft hover:text-ink" onClick={() => edit(starter(problem, language))}>Reset</button>
            </div>
            <CodeMirror value={code} height="23rem" theme={dark ? "dark" : "light"} extensions={[languages[language][1], EditorView.lineWrapping]} onChange={edit} aria-label="Code editor" className="text-[0.95rem]" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn-plain" onClick={run} disabled={Boolean(busy)}>{busy === "run" ? <Spinner /> : <Play size={16} />} Run tests</button>
            <button type="button" className="btn" onClick={submit} disabled={Boolean(busy)}>{busy === "submit" && <Spinner />} {busy === "submit" ? "Reviewing" : "Submit for review"}</button>
            {busy && language === "python" && <span className="text-sm text-soft">The first Python run takes a few seconds to load.</span>}
          </div>
          {error && <Problem message={error} onRetry={submit} />}
          {results && (
            <div>
              <h2 className={passed === results.length ? "text-pass" : "text-pen"}>{passed} of {results.length} tests passed</h2>
              <ul className="rows mt-3 font-mono text-sm">
                {results.map((result, index) => (
                  <li key={index} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-3 py-2.5">
                    {result.passed ? <Check size={17} className="text-pass" aria-label="Passed" /> : <X size={17} className="text-pen" aria-label="Failed" />}
                    <span className="break-words">{problem.tests[index][0].map(show).join(", ")}{!result.passed && <span className="block text-soft">{result.error ? <span className="text-pen">{result.error}</span> : <>expected {show(problem.tests[index][1])}, got {result.actual}</>}</span>}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
