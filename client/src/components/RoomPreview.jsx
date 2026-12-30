import { useEffect, useState } from "react";
import { Mic } from "lucide-react";
import { countFillers, countWords, splitFillers } from "../lib/speech";
import VoiceLine from "./VoiceLine";

const QUESTION = "Tell me about a feature you built from start to finish.";
const ANSWER = "I built the search page for our store. Um, the first version sent a request on every key press, so I added a short delay and cached recent results.";
const FOLLOW_UP = "How did you decide how long that delay should be?";
const words = ANSWER.split(" ");
const ASKING = 9;
const TALKING = ASKING + words.length;
const END = TALKING + 24;

/** The interview room on the home page, playing a short exchange on a loop. */
export default function RoomPreview() {
  const [still] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [step, setStep] = useState(still ? END - 1 : 0);
  useEffect(() => {
    if (still) return undefined;
    const timer = setInterval(() => setStep((value) => (value + 1) % END), 230);
    return () => clearInterval(timer);
  }, [still]);

  const following = step >= TALKING + 4;
  const said = words.slice(0, Math.max(0, step - ASKING)).join(" ");
  const talking = step >= ASKING && step < TALKING;

  return (
    <figure className="overflow-hidden rounded-2xl border border-stage-line bg-stage-raised text-white" aria-label="Preview of an interview in progress">
      <div className="flex items-center justify-between border-b border-stage-line px-5 py-3 text-sm">
        <span><b>Full Stack Developer</b> <span className="text-stage-soft">Intermediate</span></span>
        <span className="text-stage-soft">1:{String(12 + Math.floor(step / 4)).padStart(2, "0")}</span>
      </div>
      <div className="grid gap-4 p-5 sm:p-7">
        <p className="text-sm text-stage-soft">{following ? "Question 2 of 4, follow up" : "Question 1 of 3"}</p>
        <p className="min-h-16 text-xl leading-snug font-semibold sm:text-2xl">{following ? FOLLOW_UP : QUESTION}</p>
        <VoiceLine mode={still ? "idle" : talking || step < ASKING || following ? "speaking" : "idle"} className={`h-16 ${talking ? "text-white" : "text-voice"}`} />
        <div className="min-h-34 rounded-xl border border-stage-line bg-stage p-4 text-[0.95rem] leading-relaxed sm:min-h-30">
          {said ? splitFillers(said).map((part, index) => (part.filler ? <mark key={index} className="rounded-sm bg-[#edbb62]/25 text-[#edbb62]">{part.text}</mark> : part.text)) : <span className="text-stage-soft">Interviewer is speaking</span>}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-stage-soft">
          <span className={`flex items-center gap-2 ${talking ? "font-semibold text-voice" : ""}`}><Mic size={16} /> {talking ? "Listening" : "Microphone ready"}</span>
          <span>Words <b className="text-white tabular-nums">{countWords(said)}</b></span>
          <span>Filler words <b className="text-white tabular-nums">{countFillers(said)}</b></span>
        </div>
      </div>
    </figure>
  );
}
