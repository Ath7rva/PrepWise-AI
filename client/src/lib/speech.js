// The same list the Python analysis service uses for the final report.
const FILLERS = ["you know", "i mean", "kind of", "sort of", "and stuff", "basically", "actually", "literally", "um", "uh", "er"];
const PATTERN = new RegExp(`\\b(${FILLERS.join("|")})\\b`, "gi");

export const countWords = (text) => text.trim().split(/\s+/).filter(Boolean).length;
export const countFillers = (text) => text.match(PATTERN)?.length || 0;

/** Split text into parts, so filler words can be highlighted. */
export const splitFillers = (text) => text.split(PATTERN).map((part, index) => ({ text: part, filler: index % 2 === 1 }));

const canSpeak = "speechSynthesis" in window;

/** Read a question aloud. Does nothing when the browser has no voices. */
export function speak(text, onStart, onEnd) {
  if (!canSpeak || !window.speechSynthesis.getVoices().length) return;
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  utterance.voice = voices.find((voice) => /en-(IN|GB)/.test(voice.lang)) || voices.find((voice) => voice.lang.startsWith("en")) || null;
  utterance.onstart = onStart;
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export const stopSpeaking = () => canSpeak && window.speechSynthesis.cancel();
// Browsers load voices late, so ask for them early.
if (canSpeak) window.speechSynthesis.getVoices();
