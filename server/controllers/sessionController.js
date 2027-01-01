const crypto = require("crypto");
const mongoose = require("mongoose");
const Session = require("../models/Session");
const { loadSamples, removeSamples } = require("../services/demo");
const { average, skillAverages, weakestSkill } = require("../services/scoring");

// Internal and sensitive fields are excluded from responses.
const PRIVATE = "-proctoringMedia -resumeText -jobDescription -expiresAt -__v";

const notFound = (res) => res.status(404).json({ message: "That session does not exist." });

const list = async (req, res) => {
  const sessions = await Session.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(100)
    .select("role difficulty score createdAt durationSeconds isSample company roundTitle questions.question")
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
    .select("role score technicalScore communicationScore confidenceScore problemSolvingScore createdAt isSample difficulty durationSeconds")
    .lean();
  res.json({
    total: sessions.length,
    averageScore: average(sessions, "score"),
    bestScore: sessions.reduce((best, item) => Math.max(best, item.score || 0), 0),
    hasSamples: sessions.some((item) => item.isSample),
    practiceSeconds: sessions.reduce((sum, item) => sum + (item.durationSeconds || 0), 0),
    skills: skillAverages(sessions),
    weakest: weakestSkill(sessions),
    trend: sessions.slice(-20).map(({ _id, role, difficulty, score, createdAt, isSample }) => ({ id: _id, role, difficulty, score, isSample, date: createdAt })),
  });
};

/** Create or remove the public link of a report. */
const share = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
  const session = await Session.findOne({ _id: req.params.id, user: req.user._id });
  if (!session) return notFound(res);
  session.shareId = req.method === "DELETE" ? undefined : session.shareId || crypto.randomBytes(12).toString("base64url");
  await session.save();
  res.json({ shareId: session.shareId || null });
};

const readShared = async (req, res) => {
  const session = await Session.findOne({ shareId: String(req.params.shareId) }).select(`${PRIVATE} -user -job -shareId`).lean();
  if (!session) return res.status(404).json({ message: "This report is not shared any more." });
  res.json({ session });
};

const addSamples = async (req, res) => {
  if (!req.user.isDemo) return res.status(403).json({ message: "Sample reports are only available in the demo." });
  await loadSamples(req.user);
  res.status(201).end();
};

const clearSamples = async (req, res) => {
  await removeSamples(req.user);
  res.status(204).end();
};

module.exports = { addSamples, clearSamples, list, read, readShared, remove, share, summary };
