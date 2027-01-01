import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Chair from "../components/Chair";
import { Problem, Spinner } from "../components/ui";
import { createJob, errorMessage, fetchResume } from "../lib/api";
import { useLoad } from "../lib/hooks";

export default function NewJob() {
  const navigate = useNavigate();
  const { data } = useLoad(fetchResume);
  const [form, setForm] = useState({ role: "", company: "", interviewDate: "", description: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const change = ({ target }) => setForm({ ...form, [target.name]: target.value });

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { job } = await createJob(form);
      navigate(`/jobs/${job._id}`, { replace: true });
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  };

  if (busy) {
    return (
      <div role="status" className="grid min-h-[60vh] place-content-center justify-items-center gap-6 text-center">
        <div className="flex gap-3">{["screening", "technical", "behavioural", "design"].map((type) => <Chair key={type} type={type} className="h-20 motion-safe:animate-bounce" />)}</div>
        <div><h1>Setting up the rounds</h1><p className="mt-2 text-soft">Reading the job post and comparing it with your resume. This can take up to 30 seconds.</p></div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid max-w-3xl gap-6">
      <div><h1>Add a job</h1><p className="mt-1.5 text-soft">Paste the job post and PrepWise plans the interview rounds.</p></div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field">Job title<input className="input" name="role" value={form.role} onChange={change} maxLength={80} placeholder="Full Stack Developer" required /></label>
        <label className="field">Company<input className="input" name="company" value={form.company} onChange={change} maxLength={80} /></label>
      </div>
      <label className="field">Job description<textarea className="input" rows={11} name="description" value={form.description} onChange={change} maxLength={12000} placeholder="Paste the full text of the job post" required /></label>
      <label className="field max-w-60">Interview date (optional)<input type="date" className="input" name="interviewDate" value={form.interviewDate} onChange={change} /></label>
      {data && (
        <p className="rounded-lg bg-mist px-4 py-3">{data.resume.text ? <>The plan will compare this job with your resume, <b>{data.resume.name}</b>.</> : <><Link className="text-link" to="/account">Add your resume</Link> first to see which skills it covers and which are missing.</>}</p>
      )}
      {error && <Problem message={error} />}
      <div className="flex gap-3"><button className="btn">{busy && <Spinner />} Create plan</button><Link className="btn-plain" to="/jobs">Cancel</Link></div>
    </form>
  );
}
