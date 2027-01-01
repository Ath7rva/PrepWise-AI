import { useState } from "react";
import { Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Loading, Problem, Spinner } from "../components/ui";
import { clearSession, deleteAccount, errorMessage, fetchResume, getUser, saveResume } from "../lib/api";
import { useLoad } from "../lib/hooks";
import { readResume } from "../lib/resume";

export default function Account() {
  const user = getUser();
  const { data, error, retry } = useLoad(fetchResume);
  if (error) return <Problem message={error} onRetry={retry} />;
  if (!data) return <Loading label="Loading your account" />;
  return (
    <div className="grid max-w-3xl gap-10">
      <div><h1>{user.isDemo ? "Resume and account" : user.name}</h1><p className="mt-1.5 text-soft">{user.isDemo ? "This demo workspace is removed after 24 hours." : user.email}</p></div>
      <Resume initial={data.resume} />
      <Leave isDemo={user.isDemo} />
    </div>
  );
}

function Resume({ initial }) {
  const [resume, setResume] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const save = async (next) => {
    setBusy(true);
    setProblem("");
    try {
      await saveResume(next);
      setResume(next);
      setSaved(next);
    } catch (failure) {
      setProblem(errorMessage(failure));
    }
    setBusy(false);
  };
  const upload = async ({ target }) => {
    const [file] = target.files;
    target.value = "";
    if (!file) return;
    setBusy(true);
    setProblem("");
    try {
      await save({ name: file.name, text: await readResume(file) });
    } catch (failure) {
      setProblem(failure.message);
      setBusy(false);
    }
  };

  return (
    <section className="grid gap-4">
      <div><h2>Resume</h2><p className="mt-1 text-soft">Used to write your interview questions and to compare you with each job. Only the text is stored, never the file.</p></div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="btn-plain cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-brand">{busy ? <Spinner /> : <Upload size={17} />} {saved.text ? "Replace file" : "Upload PDF"}<input type="file" accept=".pdf,.txt,.md" className="sr-only" onChange={upload} disabled={busy} /></label>
        {saved.text && <span role="status"><b>{saved.name || "Resume"}</b> saved</span>}
      </div>
      <label className="field">Resume text<textarea className="input" rows={10} value={resume.text} maxLength={12000} onChange={(event) => setResume({ name: resume.name || "Pasted resume", text: event.target.value })} placeholder="Or paste the text here" /></label>
      {problem && <Problem message={problem} />}
      {resume.text !== saved.text && <p><button type="button" className="btn" disabled={busy} onClick={() => save(resume)}>Save changes</button></p>}
    </section>
  );
}

function Leave({ isDemo }) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState("");
  const remove = async () => {
    try {
      await deleteAccount();
      clearSession();
      navigate("/");
    } catch (failure) {
      setProblem(errorMessage(failure));
    }
  };
  return (
    <section className="grid justify-items-start gap-3 border-t border-line pt-8">
      <h2>{isDemo ? "Delete demo data" : "Delete account"}</h2>
      <p className="text-soft">Removes your jobs, interviews, practice and resume. This cannot be undone.</p>
      {confirming ? <span className="flex gap-3"><button type="button" className="btn-plain text-pen" onClick={remove}>Delete everything</button><button type="button" className="btn-plain" onClick={() => setConfirming(false)}>Cancel</button></span> : <button type="button" className="btn-plain" onClick={() => setConfirming(true)}>{isDemo ? "Delete demo data" : "Delete account"}</button>}
      {problem && <Problem message={problem} />}
    </section>
  );
}
