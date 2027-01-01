import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import Chair from "../components/Chair";
import { roundColors } from "../lib/rounds";
import { Problem, Spinner, WakingUp } from "../components/ui";
import { errorMessage, generateQuestions } from "../lib/api";
import { roles } from "../lib/roles";
import { useSlow } from "../lib/hooks";
import { preloadSpeech, unlockAudio } from "../lib/speech";

export default function InterviewSetup({ onReady }) {
  const { state } = useLocation();
  const { job, round } = state || {};
  const [form, setForm] = useState({
    role: "", difficulty: "Intermediate", count: "3", practiceMode: "standard",
    experienceLevel: "", techStack: "", company: "", jobDescription: "", focusMode: false, voice: true, followUps: true, ...(job ? { role: job.role, difficulty: job.level, jobId: job.id, round: round.key } : state),
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const slow = useSlow(busy, 9000);
  const change = ({ target }) => setForm({ ...form, [target.name]: target.type === "checkbox" ? target.checked : target.value });

  const submit = async (event) => {
    event.preventDefault();
    if (form.voice) unlockAudio();
    setBusy(true);
    setError("");
    try {
      const { focusMode, voice, followUps, ...setup } = { ...form, count: Number(form.count) };
      const { questions, targetedSkill } = await generateQuestions(setup);
      if (voice) preloadSpeech(questions[0]).catch(() => undefined);
      onReady({
        setup, roundTitle: round?.title, focusMode, voice, targetedSkill,
        followUpsLeft: followUps ? (setup.count === 5 ? 2 : 1) : 0,
        items: questions.map((question) => ({ question, answer: "", followUp: false })),
        index: 0, startedAt: Date.now(), warnings: 0,
      });
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-6">
      <div>
        {job && <p className="mb-4"><Link className="text-link" to={`/jobs/${job.id}`}>Back to the plan</Link></p>}
        <h1>{job ? `${round.title} round` : "New interview"}</h1>
        <p className="mt-1.5 text-soft">{job ? `${job.role}${job.company ? ` at ${job.company}` : ""}` : "A quick interview for any role. Your saved resume is used for the questions."}</p>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="sheet grid gap-7">
          {job ? (
            <div className={`flex items-center gap-5 rounded-xl p-5 text-[#16171d] ${roundColors[round.type]}`}><Chair type={round.type} className="h-28 shrink-0" /><p className="text-lg">{round.focus}</p></div>
          ) : <div className="grid gap-3">
            <label className="field">
              Role
              <input className="input" name="role" value={form.role} onChange={change} placeholder="Enter any role" maxLength={80} autoComplete="off" required />
            </label>
            <div className="flex flex-wrap gap-2">
              {roles.map((role) => <button key={role} type="button" aria-pressed={form.role === role} onClick={() => setForm({ ...form, role })} className="rounded-full border border-line px-3.5 py-1.5 text-sm font-medium hover:border-soft aria-pressed:border-brand aria-pressed:bg-tint aria-pressed:text-brand">{role}</button>)}
            </div>
          </div>}
          {!job && <Choice label="Level" name="difficulty" value={form.difficulty} onChange={change} options={[["Beginner"], ["Intermediate"], ["Advanced"]]} />}
          <Choice label="Length" name="count" value={form.count} onChange={change} options={[["3", "3 questions"], ["5", "5 questions"]]} />
          {!job && <Choice label="Focus" name="practiceMode" value={form.practiceMode} onChange={change} options={[["standard", "Balanced"], ["weak-area", "Weakest skill"]]} />}
        </div>

        <fieldset className="sheet grid gap-5">
          <legend className="sr-only">Interview options</legend>
          <h2>Interview options</h2>
          <Toggle name="voice" checked={form.voice} onChange={change} title="Spoken questions" text="The interviewer reads each question aloud." />
          <Toggle name="followUps" checked={form.followUps} onChange={change} title="Follow up questions" text="The interviewer asks more about something you said." />
          <Toggle name="focusMode" checked={form.focusMode} onChange={change} title="Proctored mode" text="Shows your camera and tracks tab switches. Video stays on your device." />
        </fieldset>
      </div>

      {!job && <details className="sheet group">
        <summary className="font-semibold">Job details (optional)</summary>
        <div className="mt-6 grid gap-6">
          <div className="grid gap-6 sm:grid-cols-3">
            <label className="field">Experience<select className="input" name="experienceLevel" value={form.experienceLevel} onChange={change}><option value="">Any</option><option>Fresher</option><option>1 to 3 years</option><option>3 to 5 years</option><option>More than 5 years</option></select></label>
            <label className="field">Tech stack<input className="input" name="techStack" value={form.techStack} onChange={change} maxLength={200} placeholder="React, Node.js" /></label>
            <label className="field">Company<input className="input" name="company" value={form.company} onChange={change} maxLength={80} /></label>
          </div>
            <label className="field">Job description<textarea className="input" rows={6} name="jobDescription" value={form.jobDescription} onChange={change} maxLength={6000} /></label>
        </div>
      </details>}

      {error && <Problem message={error} />}
      <div className="flex flex-wrap items-center gap-5">
        <button className="btn min-h-12 px-7" disabled={busy}>{busy ? <><Spinner /> Preparing questions</> : <>Start interview <ArrowRight size={18} /></>}</button>
        {slow && <WakingUp />}
      </div>
    </form>
  );
}

function Choice({ label, name, value, options, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{label}</legend>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map(([option, title = option]) => (
          <label key={option} className="choice"><input type="radio" className="sr-only" name={name} value={option} checked={value === option} onChange={onChange} />{title}</label>
        ))}
      </div>
    </fieldset>
  );
}

function Toggle({ title, text, ...input }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-5">
      <span><b className="font-semibold">{title}</b><span className="block text-sm text-soft">{text}</span></span>
      <span className="relative mt-0.5 shrink-0">
        <input type="checkbox" role="switch" aria-label={title} className="peer absolute inset-0 size-full cursor-pointer opacity-0" {...input} />
        <span className="block h-6 w-11 rounded-full bg-soft/40 peer-checked:bg-action peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand" />
        <span className="pointer-events-none absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}
