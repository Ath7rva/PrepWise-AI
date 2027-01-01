const Attempt = require("../models/Attempt");
const Session = require("../models/Session");
const Submission = require("../models/Submission");
const { average, skillAverages } = require("../services/scoring");
const { jobsWithProgress } = require("./jobController");

const DAY = 86400000;
const WEEKS = 16;

/** Everything the home page needs: jobs, totals, recent interviews and daily activity. */
const home = async (req, res) => {
  const user = req.user._id;
  const since = new Date(Date.now() - WEEKS * 7 * DAY);
  const [jobs, sessions, attempts, submissions] = await Promise.all([
    jobsWithProgress(user),
    Session.find({ user }).sort({ createdAt: 1 }).select("role score difficulty createdAt isSample durationSeconds technicalScore communicationScore confidenceScore problemSolvingScore questions.score").lean(),
    Attempt.find({ user }).sort({ createdAt: 1 }).select("score createdAt isSample").lean(),
    Submission.find({ user }).sort({ createdAt: 1 }).select("problem passed total createdAt isSample").lean(),
  ]);
  const everything = [...sessions, ...attempts, ...submissions];
  res.json({
    jobs: jobs.map(({ description, skills, ...job }) => job), // eslint-disable-line no-unused-vars
    interviews: sessions.length,
    averageScore: average(sessions, "score"),
    questionsAnswered: sessions.reduce((sum, item) => sum + item.questions.length, 0) + attempts.length,
    problemsSolved: new Set(submissions.filter((item) => item.passed === item.total).map((item) => item.problem)).size,
    skills: sessions.length ? skillAverages(sessions) : [],
    trend: sessions.slice(-20).map(({ _id, role, difficulty, score, createdAt, isSample }) => ({ id: _id, role, difficulty, score, isSample, date: createdAt })),
    activity: everything.filter((item) => item.createdAt >= since).map((item) => item.createdAt),
    hasSamples: everything.some((item) => item.isSample) || jobs.some((job) => job.isSample),
  });
};

module.exports = { home };
