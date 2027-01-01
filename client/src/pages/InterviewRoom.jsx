import { useEffect, useRef, useState } from "react";
import { ArrowRight, Mic, RotateCcw, Square, Volume2, VolumeX } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FocusCamera from "../components/FocusCamera";
import VoiceLine from "../components/VoiceLine";
import { Problem, Spinner } from "../components/ui";
import { askFollowUp, errorMessage, evaluateInterview } from "../lib/api";
import { clock } from "../lib/format";
import { useDictation, useMicLevel } from "../lib/hooks";
import { countFillers, countWords, preloadSpeech, speak, stopSpeaking, unlockAudio, voiceLevel } from "../lib/speech";

const ANSWER_LIMIT = 6000;
const FOLLOW_UP_WORDS = 15;

export default function InterviewRoom({ run, setRun, onSaved }) {
  const navigate = useNavigate();
  const { items, index, voice } = run;
  const { question, answer, followUp } = items[index];
  const [stage, setStage] = useState("answering"); // answering, thinking or evaluating
  const [speaking, setSpeaking] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [take, setTake] = useState(null); // when dictation started and how many words were already there
  const heading = useRef(null);

  const update = (changes) => setRun((current) => ({ ...current, ...changes }));
  const setAnswer = (text) =>
    setRun((current) => ({ ...current, items: current.items.map((item, position) => (position === index ? { ...item, answer: text.slice(0, ANSWER_LIMIT) } : item)) }));
  const dictation = useDictation(setAnswer);
  const level = useMicLevel(dictation.listening);

  const seconds = Math.max(0, Math.round((now - run.startedAt) / 1000));
  const words = countWords(answer);
  const answered = items.filter((item) => item.answer.trim()).length;
  const last = index === items.length - 1;
  const takeSeconds = take ? (now - take.at) / 1000 : 0;
  const pace = dictation.listening && takeSeconds > 5 ? Math.max(0, Math.round(((words - take.words) / takeSeconds) * 60)) : null;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (voice) speak(question, () => setSpeaking(true), () => setSpeaking(false));
    return stopSpeaking;
  }, [question, voice]);

  // Have the next voice clip ready before it is needed.
  const upcoming = items[index + 1]?.question;
  useEffect(() => {
    if (voice && upcoming) preloadSpeech(upcoming).catch(() => undefined);
  }, [upcoming, voice]);

  const ask = () => {
    unlockAudio();
    speak(question, () => setSpeaking(true), () => setSpeaking(false));
  };
  const toggleDictation = () => {
    if (dictation.listening) return dictation.stop();
    stopSpeaking();
    setSpeaking(false);
    setTake({ at: Date.now(), words });
    dictation.start(answer);
  };
  const go = (position) => {
    dictation.stop();
    setError("");
    update({ index: position });
    heading.current?.focus();
  };

  const next = async () => {
    dictation.stop();
    const eligible = run.followUpsLeft > 0 && !followUp && !items[index].probed && words >= FOLLOW_UP_WORDS;
    if (eligible) {
      setStage("thinking");
      try {
        const { role, difficulty } = run.setup;
        const reply = await askFollowUp({ role, difficulty, question, answer });
        setStage("answering");
        setRun((current) => ({
          ...current,
          followUpsLeft: current.followUpsLeft - 1,
          index: index + 1,
          items: [
            ...current.items.slice(0, index),
            { ...current.items[index], probed: true },
            { question: reply.question, answer: "", followUp: true },
            ...current.items.slice(index + 1),
          ],
        }));
        heading.current?.focus();
        return;
      } catch {
        setStage("answering"); // Carry on with the planned questions.
      }
    }
    if (last) finish();
    else go(index + 1);
  };

  const finish = async () => {
    dictation.stop();
    stopSpeaking();
    setStage("evaluating");
    setError("");
    try {
      const { count, ...setup } = run.setup; // eslint-disable-line no-unused-vars
      const { session } = await evaluateInterview({
        ...setup,
        targetedSkill: run.targetedSkill,
        focusMode: run.focusMode,
        warningCount: run.warnings,
        durationSeconds: Math.min(4 * 3600, seconds),
        answers: items.map((item) => ({ question: item.question, answer: item.answer, followUp: item.followUp })),
      });
      onSaved();
      navigate(`/sessions/${session._id}`, { replace: true });
    } catch (failure) {
      setError(`${errorMessage(failure)} Your answers are still here.`);
      setStage("answering");
    }
  };

  if (stage === "evaluating") return <Evaluating answers={answered} />;

  const mode = dictation.listening ? "listening" : speaking || stage === "thinking" ? "speaking" : "idle";
  const status = { listening: "Listening to your answer", speaking: stage === "thinking" ? "Preparing a follow up" : "Interviewer is speaking", idle: "Waiting for your answer" }[mode];

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-stage text-ink">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-stage-line px-4 py-3 sm:px-8">
        <img src="/favicon.svg" alt="" width="28" height="28" />
        <p className="mr-auto"><b>{run.setup.role}{run.roundTitle && `, ${run.roundTitle.toLowerCase()} round`}</b> <span className="text-stage-soft max-sm:hidden">{run.setup.difficulty}{run.targetedSkill && `, focus on ${run.targetedSkill.toLowerCase()}`}</span></p>
        <p className="font-semibold"><span className="sr-only">Time so far </span>{clock(seconds)}</p>
        {leaving ? (
          <span className="flex items-center gap-4 text-sm">Discard this interview? <button type="button" className="text-link" onClick={() => setRun(null)}>Discard</button><button type="button" className="text-link" onClick={() => setLeaving(false)}>Cancel</button></span>
        ) : <button type="button" className="text-sm font-semibold text-stage-soft hover:text-ink" onClick={() => setLeaving(true)}>Exit</button>}
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-6 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:py-10">
        <section className="flex flex-col gap-6">
          <ol className="flex gap-1.5" aria-label={`Question ${index + 1} of ${items.length}`}>
            {items.map((item, position) => <li key={position} className={`h-1.5 flex-1 rounded-full ${position < index ? "bg-voice/50" : position === index ? "bg-voice" : "bg-stage-line"}`} />)}
          </ol>
          <div className="my-auto grid gap-6">
            <p className="text-stage-soft">Question {index + 1} of {items.length}{followUp && ", follow up"}</p>
            <h1 ref={heading} tabIndex={-1} className="text-2xl leading-tight font-semibold outline-none sm:text-3xl xl:text-4xl">{question}</h1>
            <VoiceLine mode={dictation.listening || speaking ? "live" : mode} level={dictation.listening ? level : voiceLevel} className="h-16 text-voice sm:h-32" />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <p role="status" className="mr-auto text-stage-soft">{status}</p>
              <button type="button" className="btn-stage" onClick={ask} disabled={!voice}><RotateCcw size={16} /> Repeat</button>
              <button type="button" className="btn-stage" aria-pressed={!voice} onClick={() => { unlockAudio(); stopSpeaking(); setSpeaking(false); update({ voice: !voice }); }}>{voice ? <><Volume2 size={17} /> Voice on</> : <><VolumeX size={17} /> Voice off</>}</button>
            </div>
          </div>
          {run.focusMode && <FocusCamera count={run.warnings} onLeave={() => setRun((current) => ({ ...current, warnings: current.warnings + 1 }))} />}
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex min-h-80 flex-1 flex-col overflow-hidden rounded-2xl border border-stage-line bg-stage-raised focus-within:border-voice">
            <textarea value={answer} onChange={(event) => setAnswer(event.target.value)} readOnly={dictation.listening} aria-label="Your answer" placeholder={dictation.supported ? "Press Speak to answer, or type here" : "Type your answer here"} className="w-full flex-1 resize-none bg-transparent p-5 text-lg leading-relaxed outline-none placeholder:text-stage-soft sm:p-7" />
            <dl className="grid grid-cols-3 border-t border-stage-line text-sm">
              <Live label="Words" value={words} />
              <Live label="Filler words" value={countFillers(answer)} />
              <Live label="Words per minute" value={pace ?? "Not speaking"} quiet={pace === null} />
            </dl>
          </div>
          {dictation.error && <Problem message={dictation.error} />}
          {error && <Problem message={error} onRetry={finish} />}
          <div className="flex flex-wrap items-center gap-3">
            {dictation.supported && (
              <button type="button" className={dictation.listening ? "btn-stage" : "btn-voice"} aria-pressed={dictation.listening} onClick={toggleDictation} disabled={stage === "thinking"}>
                {dictation.listening ? <><Square size={15} className="fill-current" /> Stop speaking</> : <><Mic size={18} /> Speak</>}
              </button>
            )}
            {index > 0 && <button type="button" className="btn-stage" onClick={() => go(index - 1)} disabled={stage === "thinking"}>Back</button>}
            <button type="button" className="btn-stage ml-auto" onClick={next} disabled={stage === "thinking" || (last && !answered)}>
              {stage === "thinking" ? <><Spinner /> One moment</> : last ? (answered < items.length && answered ? `Submit with ${items.length - answered} skipped` : "Submit interview") : <>{answer.trim() ? "Next question" : "Skip question"} <ArrowRight size={17} /></>}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

const Live = ({ label, value, quiet }) => (
  <div className="border-stage-line px-4 py-3 not-first:border-l sm:px-5"><dt className="text-stage-soft">{label}</dt><dd className={`mt-0.5 font-semibold tabular-nums ${quiet ? "text-stage-soft" : "text-lg"}`}>{value}</dd></div>
);

function Evaluating({ answers }) {
  return (
    <div role="status" className="fixed inset-0 z-50 grid place-content-center justify-items-center gap-6 bg-stage px-6 text-center text-ink">
      <VoiceLine mode="speaking" className="h-24 max-w-md text-voice" />
      <h1>Evaluating your answers</h1>
      <p className="max-w-md text-stage-soft">Scoring {answers} {answers === 1 ? "answer" : "answers"} for accuracy, structure and delivery. This can take up to 30 seconds.</p>
    </div>
  );
}
