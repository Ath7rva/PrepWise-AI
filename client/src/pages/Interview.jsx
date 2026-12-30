import { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import FocusCamera from "../components/FocusCamera";
import { Problem, Spinner, WakingUp } from "../components/ui";
import { errorMessage, evaluateInterview, generateQuestions } from "../lib/api";
import { clock } from "../lib/format";
import { useDictation, useSlow } from "../lib/hooks";

const DRAFT = "interview";
const roles = ["Frontend Developer", "Backend Developer", "Full Stack Developer", "Java Developer", "Python Developer", "Data Analyst", "DevOps Engineer", "QA Engineer", "Product Manager", "Business Development Executive"];

const readDraft = () => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT));
  } catch {
    return null;
  }
};

export default function Interview() {
  const [run, setRun] = useState(readDraft);

  // Keep answers through a refresh or an accidental back button.
  useEffect(() => {
    if (run) sessionStorage.setItem(DRAFT, JSON.stringify(run));
    else sessionStorage.removeItem(DRAFT);
  }, [run]);

  return run ? <Questions run={run} setRun={setRun} /> : <Setup onReady={setRun} />;
}

function Setup({ onReady }) {
  const { state } = useLocation();
  const [form, setForm] = useState({
    role: "", difficulty: "Intermediate", count: 3, practiceMode: state?.practiceMode || "standard",
    experienceLevel: "", techStack: "", company: "", jobDescription: "", resumeText: "", focusMode: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const slow = useSlow(busy, 9000);
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.type === "checkbox" ? event.target.checked : event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { focusMode, ...request } = { ...form, count: Number(form.count) };
      const { questions, targetedSkill } = await generateQuestions(request);
      onReady({ setup: request, focusMode, targetedSkill, questions, answers: questions.map(() => ""), index: 0, startedAt: Date.now(), warnings: 0 });
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-7">
      <div>
        <h1>Set up your interview</h1>
        <p className="mt-2 text-soft">Choose a role and level. Add job details for more relevant questions.</p>
      </div>
      <div className="sheet grid gap-6">
        <label className="field">
          Role
          <input className="input" name="role" list="roles" value={form.role} onChange={change} placeholder="Frontend Developer" maxLength={80} autoComplete="off" required />
          <datalist id="roles">{roles.map((role) => <option key={role} value={role} />)}</datalist>
          <small>Choose from the list or enter any role</small>
        </label>
        <div className="grid gap-6 sm:grid-cols-3">
          <label className="field">Level<select className="input" name="difficulty" value={form.difficulty} onChange={change}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
          <label className="field">Length<select className="input" name="count" value={form.count} onChange={change}><option value={3}>3 questions, about 5 min</option><option value={5}>5 questions, about 10 min</option></select></label>
          <label className="field">Focus<select className="input" name="practiceMode" value={form.practiceMode} onChange={change}><option value="standard">Balanced mix</option><option value="weak-area">Weakest skill</option></select></label>
        </div>
        <details className="border-t border-line pt-4">
          <summary className="min-h-9 font-semibold">Job details and resume (optional)</summary>
          <div className="mt-4 grid gap-6">
            <div className="grid gap-6 sm:grid-cols-3">
              <label className="field">Experience<select className="input" name="experienceLevel" value={form.experienceLevel} onChange={change}><option value="">Any</option><option>Fresher</option><option>1 to 3 years</option><option>3 to 5 years</option><option>More than 5 years</option></select></label>
              <label className="field">Tech stack<input className="input" name="techStack" value={form.techStack} onChange={change} maxLength={200} placeholder="React, Node.js" /></label>
              <label className="field">Company<input className="input" name="company" value={form.company} onChange={change} maxLength={80} /></label>
            </div>
            <label className="field">Job description<textarea className="input" rows={4} name="jobDescription" value={form.jobDescription} onChange={change} maxLength={6000} /></label>
            <label className="field">Resume text<textarea className="input" rows={4} name="resumeText" value={form.resumeText} onChange={change} maxLength={8000} /></label>
          </div>
        </details>
        <label className="flex items-start gap-3 border-t border-line pt-5">
          <input type="checkbox" name="focusMode" checked={form.focusMode} onChange={change} className="mt-1 size-5 accent-ink" />
          <span><b className="font-semibold">Proctored mode</b><br /><span className="text-soft">Displays your camera and tracks tab switches during the interview. Video stays on your device.</span></span>
        </label>
      </div>
      {error && <Problem message={error} />}
      <div className="flex flex-wrap items-center gap-5">
        <button className="btn px-7" disabled={busy}>{busy && <Spinner />}{busy ? "Preparing questions" : "Start interview"}</button>
        {slow && <WakingUp />}
      </div>
    </form>
  );
}

function Questions({ run, setRun }) {
  const navigate = useNavigate();
  const { questions, answers, index } = run;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const heading = useRef(null);
  const last = index === questions.length - 1;
  const answered = answers.filter((answer) => answer.trim()).length;
  const seconds = Math.max(0, Math.round((now - run.startedAt) / 1000));

  const update = (changes) => setRun((current) => ({ ...current, ...changes }));
  const setAnswer = (text) => setRun((current) => ({ ...current, answers: current.answers.map((item, position) => (position === index ? text.slice(0, 6000) : item)) }));
  const dictation = useDictation(setAnswer);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => () => window.speechSynthesis?.cancel(), [index]);

  const move = (step) => {
    dictation.stop();
    setError("");
    update({ index: index + step });
    heading.current?.focus();
  };

  const readAloud = () => {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(questions[index]));
  };

  const finish = async () => {
    dictation.stop();
    setBusy(true);
    setError("");
    try {
      const { count, ...setup } = run.setup; // eslint-disable-line no-unused-vars
      const { session } = await evaluateInterview({
        ...setup,
        targetedSkill: run.targetedSkill,
        focusMode: run.focusMode,
        warningCount: run.warnings,
        durationSeconds: Math.min(4 * 3600, seconds),
        answers: questions.map((question, position) => ({ question, answer: answers[position] })),
      });
      sessionStorage.removeItem(DRAFT);
      navigate(`/sessions/${session._id}`, { replace: true });
    } catch (failure) {
      setError(`${errorMessage(failure)} Your answers are still here.`);
      setBusy(false);
    }
  };

  if (busy) {
    return (
      <div role="status" className="grid min-h-[50vh] place-content-center justify-items-center gap-3 text-center">
        <Spinner size={30} /><h1>Evaluating your answers</h1><p className="text-soft">Your report will be ready in a few seconds.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-soft">
        <p>{run.setup.role}, {run.setup.difficulty.toLowerCase()}{run.targetedSkill && `, focus on ${run.targetedSkill.toLowerCase()}`}</p>
        <p className="tabular-nums"><span className="sr-only">Time so far </span>{clock(seconds)}</p>
      </div>
      <div className="grid grid-flow-col gap-1.5" aria-hidden="true">{questions.map((question, position) => <i key={question + position} className={`h-1.5 ${position <= index ? "bg-ink" : "bg-line"}`} />)}</div>

      {run.focusMode && <FocusCamera count={run.warnings} onLeave={() => setRun((current) => ({ ...current, warnings: current.warnings + 1 }))} />}

      <section className="sheet grid gap-5">
        <p className="text-soft">Question {index + 1} of {questions.length}</p>
        <h1 ref={heading} tabIndex={-1} className="text-2xl outline-none sm:text-3xl">{questions[index]}</h1>
        <textarea className="input font-serif text-lg leading-relaxed" rows={8} value={answers[index]} onChange={(event) => setAnswer(event.target.value)} readOnly={dictation.listening} aria-label="Your answer" placeholder="Type your answer, or use dictation" />
        <div className="flex flex-wrap items-center gap-3">
          {dictation.supported && (
            <button type="button" className="btn-plain" aria-pressed={dictation.listening} onClick={() => (dictation.listening ? dictation.stop() : dictation.start(answers[index]))}>
              {dictation.listening ? <><Square size={15} className="fill-pen text-pen" /> Stop dictating</> : <><Mic size={17} /> Dictate</>}
            </button>
          )}
          {"speechSynthesis" in window && <button type="button" className="btn-plain" onClick={readAloud}><Volume2 size={17} /> Read question aloud</button>}
          {dictation.listening && <span role="status" className="text-pen">Listening. Speak normally.</span>}
        </div>
        {dictation.error && <Problem message={dictation.error} />}
      </section>

      {error && <Problem message={error} onRetry={finish} />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3">
          {index > 0 && <button type="button" className="btn-plain" onClick={() => move(-1)}>Back</button>}
          {leaving ? (
            <span className="flex flex-wrap items-center gap-4">Discard this interview? <button type="button" className="text-link text-pen" onClick={() => setRun(null)}>Discard</button><button type="button" className="text-link" onClick={() => setLeaving(false)}>Cancel</button></span>
          ) : <button type="button" className="text-link px-1" onClick={() => setLeaving(true)}>Discard interview</button>}
        </div>
        {last ? (
          <button type="button" className="btn" onClick={finish} disabled={!answered}>{answered < questions.length && answered ? `Submit with ${questions.length - answered} skipped` : "Submit interview"}</button>
        ) : <button type="button" className="btn" onClick={() => move(1)}>{answers[index].trim() ? "Next question" : "Skip question"}</button>}
      </div>
    </div>
  );
}
