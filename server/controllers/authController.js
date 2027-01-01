const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const User = require("../models/User");
const Attempt = require("../models/Attempt");
const Job = require("../models/Job");
const Session = require("../models/Session");
const Submission = require("../models/Submission");
const { createDemoUser } = require("../services/demo");

const email = z.string("Enter your email.").trim().toLowerCase().pipe(z.email("Enter a valid email address."));

const registerSchema = z.object({
  name: z.string("Enter your name.").trim().min(1, "Enter your name.").max(80, "That name is too long."),
  email: email.refine((value) => !value.endsWith("@demo.local"), "Enter a valid email address."),
  // bcrypt ignores everything after 72 bytes
  password: z.string("Choose a password.").min(8, "Use at least 8 characters for your password.").max(72, "Use at most 72 characters for your password."),
});

const loginSchema = z.object({ email, password: z.string("Enter your password.").min(1, "Enter your password.") });

const resumeSchema = z.object({ name: z.string().trim().max(120).default("Resume"), text: z.string().trim().max(12000, "That resume is too long. Keep it under 12000 characters.") });

const saveResume = async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { resume: req.body.text ? req.body : { name: "", text: "" } });
  res.status(204).end();
};

const readResume = (req, res) => res.json({ resume: { name: req.user.resume?.name || "", text: req.user.resume?.text || "" } });

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.isDemo ? "" : user.email, isDemo: Boolean(user.isDemo) });

const reply = (res, status, user) =>
  res.status(status).json({
    token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: user.isDemo ? "24h" : "7d" }),
    user: publicUser(user),
  });

const register = async (req, res) => {
  const { name, email: address, password } = req.body;
  try {
    reply(res, 201, await User.create({ name, email: address, password: await bcrypt.hash(password, 10) }));
  } catch (error) {
    // The unique index decides, so two signups at the same moment cannot both win.
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists. Sign in instead." });
    throw error;
  }
};

const login = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  const matches = user && !user.isDemo && (await bcrypt.compare(req.body.password, user.password));
  if (!matches) return res.status(401).json({ message: "Wrong email or password." });
  reply(res, 200, user);
};

const demo = async (req, res) => reply(res, 201, await createDemoUser());

const me = (req, res) => res.json({ user: publicUser(req.user) });

const deleteAccount = async (req, res) => {
  await Promise.all([Attempt, Job, Session, Submission].map((model) => model.deleteMany({ user: req.user._id })));
  await User.deleteOne({ _id: req.user._id });
  res.status(204).end();
};

module.exports = { readResume, resumeSchema, saveResume, register, login, demo, me, deleteAccount, registerSchema, loginSchema };
