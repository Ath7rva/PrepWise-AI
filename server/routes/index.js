const express = require("express");
const { rateLimit } = require("express-rate-limit");
const auth = require("../controllers/authController");
const interviews = require("../controllers/interviewController");
const jobs = require("../controllers/jobController");
const practice = require("../controllers/practiceController");
const { home } = require("../controllers/homeController");
const sessions = require("../controllers/sessionController");
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");

const limit = (max, minutes, keyGenerator) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    ...(keyGenerator && { keyGenerator }),
    message: { message: "Too many requests. Please wait a few minutes and try again." },
  });

const router = express.Router();

router.post("/auth/register", limit(20, 15), validate(auth.registerSchema), auth.register);
router.post("/auth/login", limit(20, 15), validate(auth.loginSchema), auth.login);
router.post("/auth/demo", limit(20, 15), auth.demo);
router.get("/auth/me", protect, auth.me);
router.get("/auth/resume", protect, auth.readResume);
router.put("/auth/resume", protect, validate(auth.resumeSchema), auth.saveResume);
router.delete("/auth/me", protect, auth.deleteAccount);

// AI routes are limited per account.
const aiLimit = limit(40, 60, (req) => String(req.user._id));
router.post("/interviews/questions", protect, aiLimit, validate(interviews.questionsSchema), interviews.generateQuestions);
router.post("/interviews/speech", protect, limit(60, 60, (req) => String(req.user._id)), validate(interviews.speechSchema), interviews.speakQuestion);
router.post("/interviews/follow-up", protect, aiLimit, validate(interviews.followUpSchema), interviews.askFollowUp);
router.post("/interviews", protect, aiLimit, validate(interviews.evaluationSchema), interviews.evaluateInterview);

router.get("/home", protect, home);

router.get("/jobs", protect, jobs.list);
router.post("/jobs", protect, aiLimit, validate(jobs.createSchema), jobs.create);
router.get("/jobs/:id", protect, jobs.read);
router.patch("/jobs/:id", protect, validate(jobs.updateSchema), jobs.update);
router.delete("/jobs/:id", protect, jobs.remove);

router.get("/practice", protect, practice.progress);
router.post("/practice/attempts", protect, aiLimit, validate(practice.attemptSchema), practice.attempt);
router.post("/practice/submissions", protect, aiLimit, validate(practice.submissionSchema), practice.submit);

router.get("/shared/:shareId", limit(120, 15), sessions.readShared);
router.post("/sessions/:id/share", protect, sessions.share);
router.delete("/sessions/:id/share", protect, sessions.share);
router.get("/sessions", protect, sessions.list);
router.get("/sessions/summary", protect, sessions.summary);
router.post("/sessions/samples", protect, sessions.addSamples);
router.delete("/sessions/samples", protect, sessions.clearSamples);
router.get("/sessions/:id", protect, sessions.read);
router.delete("/sessions/:id", protect, sessions.remove);

module.exports = router;
