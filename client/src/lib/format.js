export const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export const formatDuration = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  return minutes ? `${minutes} min` : `${seconds} sec`;
};

export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export const scoreColor = (score) => (score >= 75 ? "text-pass" : score >= 50 ? "text-warn" : "text-pen");

export const verdict = (score) =>
  score >= 85 ? "Excellent" : score >= 70 ? "Good" : score >= 50 ? "Developing" : "Needs improvement";

/** Whole days from today until a date, negative once it has passed. */
export const daysUntil = (value) => Math.round((new Date(value).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000);

export const countdown = (value) => {
  const days = daysUntil(value);
  if (days < 0) return "Interview date has passed";
  return days === 0 ? "Interview is today" : `${days} ${days === 1 ? "day" : "days"} to the interview`;
};
