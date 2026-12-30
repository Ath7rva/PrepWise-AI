import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getUser } from "../lib/api";
import InterviewRoom from "./InterviewRoom";
import InterviewSetup from "./InterviewSetup";

const DRAFT = "interview";

const readDraft = () => {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT));
    return draft?.items ? draft : null;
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

  if (!getUser()) return <Navigate to="/login" replace />;
  return run ? <InterviewRoom run={run} setRun={setRun} onSaved={() => sessionStorage.removeItem(DRAFT)} /> : <InterviewSetup onReady={setRun} />;
}
