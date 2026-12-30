// The four skills the app tracks, weakest first when sorted.
const SKILLS = {
  technicalScore: "Technical",
  communicationScore: "Communication",
  confidenceScore: "Structure",
  problemSolvingScore: "Problem solving",
};

const average = (items, field) =>
  items.length ? Math.round(items.reduce((sum, item) => sum + (item[field] || 0), 0) / items.length) : 0;

const skillAverages = (sessions) =>
  Object.entries(SKILLS).map(([key, label]) => ({ key, label, average: average(sessions, key) }));

const weakestSkill = (sessions) =>
  sessions.length ? skillAverages(sessions).sort((a, b) => a.average - b.average)[0] : null;

module.exports = { SKILLS, average, skillAverages, weakestSkill };
