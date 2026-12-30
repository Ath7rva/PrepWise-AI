import { fetchSpeech } from "./api";

// The same list the Python analysis service uses for the final report.
const FILLERS = ["you know", "i mean", "kind of", "sort of", "and stuff", "basically", "actually", "literally", "um", "uh", "er"];
const PATTERN = new RegExp(`\\b(${FILLERS.join("|")})\\b`, "gi");

export const countWords = (text) => text.trim().split(/\s+/).filter(Boolean).length;
export const countFillers = (text) => text.match(PATTERN)?.length || 0;

/** Split text into parts, so filler words can be highlighted. */
export const splitFillers = (text) => text.split(PATTERN).map((part, index) => ({ text: part, filler: index % 2 === 1 }));

/* The interviewer's voice. Clips come from the API and play through one audio context. */
export const voiceLevel = { current: 0 };
const clips = new Map();
let context;
let source;
let meter;
let turn = 0;

/** Browsers only allow sound after a click, so call this from one. */
export function unlockAudio() {
  context ??= new AudioContext();
  context.resume();
}

/** Fetch a clip ahead of time. Failed requests are forgotten, so they can be tried again. */
export function preloadSpeech(text) {
  if (!clips.has(text)) {
    const clip = fetchSpeech(text);
    clip.catch(() => clips.delete(text));
    clips.set(text, clip);
  }
  return clips.get(text);
}

export function stopSpeaking() {
  turn += 1;
  clearInterval(meter);
  voiceLevel.current = 0;
  if (source) {
    source.onended = null;
    source.stop();
    source = null;
  }
}

/** Speak a question. The question stays on screen, so a missing clip only means silence. */
export async function speak(text, onStart, onEnd) {
  stopSpeaking();
  const mine = turn;
  try {
    const clip = await preloadSpeech(text);
    context ??= new AudioContext();
    const buffer = await context.decodeAudioData(clip.slice(0));
    if (mine !== turn) return;
    if (context.state !== "running") return onEnd();
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    const samples = new Uint8Array(analyser.fftSize);
    source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(analyser).connect(context.destination);
    source.onended = () => {
      stopSpeaking();
      onEnd();
    };
    source.start();
    onStart();
    meter = setInterval(() => {
      analyser.getByteTimeDomainData(samples);
      const power = samples.reduce((sum, value) => sum + ((value - 128) / 128) ** 2, 0) / samples.length;
      voiceLevel.current = Math.min(1, Math.sqrt(power) * 4);
    }, 40);
  } catch {
    if (mine === turn) onEnd();
  }
}
