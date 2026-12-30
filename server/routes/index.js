const express = require("express");
const { rateLimit } = require("express-rate-limit");
const auth = require("../controllers/authController");
const interviews = require("../controllers/interviewController");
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
router.delete("/auth/me", protect, auth.deleteAccount);

// AI routes are limited per account.
const aiLimit = limit(40, 60, (req) => String(req.user._id));
router.post("/interviews/questions", protect, aiLimit, validate(interviews.questionsSchema), interviews.generateQuestions);
router.post("/interviews/speech", protect, limit(60, 60, (req) => String(req.user._id)), validate(interviews.speechSchema), interviews.speakQuestion);
router.post("/interviews/follow-up", protect, aiLimit, validate(interviews.followUpSchema), interviews.askFollowUp);
router.post("/interviews", protect, aiLimit, validate(interviews.evaluationSchema), interviews.evaluateInterview);

router.get("/sessions", protect, sessions.list);
router.get("/sessions/summary", protect, sessions.summary);
router.post("/sessions/samples", protect, sessions.addSamples);
router.delete("/sessions/samples", protect, sessions.clearSamples);
router.get("/sessions/:id", protect, sessions.read);
router.delete("/sessions/:id", protect, sessions.remove);

module.exports = router;
