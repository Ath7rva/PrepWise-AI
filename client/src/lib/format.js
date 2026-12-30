export const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export const formatDuration = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  return minutes ? `${minutes} min` : `${seconds} sec`;
};

export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export const scoreColor = (score) => (score >= 75 ? "text-pass" : score >= 50 ? "text-ink" : "text-pen");

export const verdict = (score) =>
  score >= 85 ? "Ready to interview" : score >= 65 ? "Solid, with gaps" : score >= 40 ? "Needs work" : "Start with the basics";
