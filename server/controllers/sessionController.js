const mongoose = require("mongoose");
const Session = require("../models/Session");
const { average, skillAverages, weakestSkill } = require("../services/scoring");

// Old sessions hold webcam pictures from an earlier version. They are never sent out again.
const PRIVATE = "-proctoringMedia -resumeText -jobDescription -expiresAt -__v";

const notFound = (res) => res.status(404).json({ message: "That session does not exist." });

const list = async (req, res) => {
  const sessions = await Session.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(100)
    .select("role difficulty score createdAt durationSeconds isSample questions.question")
    .lean();
  res.json({
    sessions: sessions.map(({ questions, ...session }) => ({ ...session, questionCount: questions?.length || 0 })),
  });
};

const read = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
  const session = await Session.findOne({ _id: req.params.id, user: req.user._id }).select(PRIVATE).lean();
  if (!session) return notFound(res);
  res.json({ session });
};

const remove = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
  const { deletedCount } = await Session.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!deletedCount) return notFound(res);
  res.status(204).end();
};

const summary = async (req, res) => {
  const sessions = await Session.find({ user: req.user._id })
    .sort({ createdAt: 1 })
    .select("role score technicalScore communicationScore confidenceScore problemSolvingScore createdAt isSample")
    .lean();
  res.json({
    total: sessions.length,
    averageScore: average(sessions, "score"),
    bestScore: sessions.reduce((best, item) => Math.max(best, item.score || 0), 0),
    hasSamples: sessions.some((item) => item.isSample),
    skills: skillAverages(sessions),
    weakest: weakestSkill(sessions),
    trend: sessions.slice(-20).map(({ _id, role, score, createdAt }) => ({ id: _id, role, score, date: createdAt })),
  });
};

module.exports = { list, read, remove, summary };
