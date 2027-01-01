import { useState } from "react";
import { Check, Download, Link2, RotateCcw } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ReportView from "../components/ReportView";
import { Loading, Problem, Spinner } from "../components/ui";
import { deleteSession, errorMessage, fetchSession, shareSession, unshareSession } from "../lib/api";
import { useLoad } from "../lib/hooks";
import { downloadReport } from "../lib/report";

export default function Report() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, retry } = useLoad(fetchSession, id);
  const [busy, setBusy] = useState("");
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState("");
  if (error) return <><Problem message={error} onRetry={retry} /><p><Link className="text-link" to="/sessions">All interviews</Link></p></>;
  if (!data) return <Loading label="Opening the report" />;
  const { session } = data;
  const link = session.shareId && `${window.location.origin}/r/${session.shareId}`;

  const act = (name, action) => async () => {
    setBusy(name);
    setProblem("");
    try {
      await action();
    } catch (failure) {
      setProblem(name === "pdf" ? "The PDF could not be created. Please try again." : errorMessage(failure));
    }
    setBusy("");
  };
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false); // The link is on screen and can be copied by hand.
    }
  };
  const share = act("share", async () => {
    const { shareId } = await shareSession(id);
    await copy(`${window.location.origin}/r/${shareId}`);
    retry();
  });
  const unshare = act("unshare", async () => {
    await unshareSession(id);
    retry();
  });
  const remove = act("delete", async () => {
    await deleteSession(id);
    navigate("/sessions", { replace: true });
  });

  const { role, difficulty, techStack, company, experienceLevel, job } = session;
  const actions = (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn" onClick={link ? () => copy(link) : share} disabled={busy === "share"}>{busy === "share" ? <Spinner /> : copied ? <Check size={17} /> : <Link2 size={17} />} {copied ? "Link copied" : link ? "Copy link" : "Share report"}</button>
        <button type="button" className="btn-plain" onClick={act("pdf", () => downloadReport(session))} disabled={busy === "pdf"}>{busy === "pdf" ? <Spinner /> : <Download size={17} />} Download PDF</button>
        {job ? <Link className="btn-plain" to={`/jobs/${job}`}>Open job plan</Link> : <Link className="btn-plain" to="/interview" state={{ role, difficulty, techStack, company, experienceLevel }}><RotateCcw size={16} /> Retake</Link>}
        {confirming ? (
          <span className="flex flex-wrap items-center gap-4 pl-2">Delete this report? <button type="button" className="text-link text-pen" onClick={remove}>Delete</button><button type="button" className="text-link" onClick={() => setConfirming(false)}>Cancel</button></span>
        ) : <button type="button" className="text-link px-2" onClick={() => setConfirming(true)}>Delete report</button>}
      </div>
      {link && <p className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-tint px-4 py-3"><span>Anyone with this link can read the report: <b className="break-all">{link}</b></span><button type="button" className="text-link" onClick={unshare}>Stop sharing</button></p>}
      {problem && <Problem message={problem} />}
    </div>
  );

  return (
    <>
      <p><Link className="text-link" to="/sessions">All interviews</Link></p>
      <ReportView session={session} actions={actions} />
    </>
  );
}
