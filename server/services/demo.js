const crypto = require("crypto");
const User = require("../models/User");
const Session = require("../models/Session");
const Job = require("../models/Job");
const Attempt = require("../models/Attempt");
const Submission = require("../models/Submission");
const sessions = require("../data/sampleSessions.json");
const sample = require("../data/sampleJob.json"); // a job with practice and coding

const DEMO_HOURS = 24;

/** Create an isolated, empty demo account. TTL indexes remove it after 24 hours. */
const createDemoUser = () =>
  User.create({
    name: "Guest",
    email: `${crypto.randomUUID()}@demo.local`,
    password: "!", // not a valid bcrypt hash, so password login is impossible
    isDemo: true,
    expiresAt: new Date(Date.now() + DEMO_HOURS * 3600 * 1000),
  });

const daysAgo = (days) => new Date(Date.now() - days * 86400 * 1000);

/** Fill a demo account with example data. It is only added on request. */
async function loadSamples(user) {
  await removeSamples(user);
  const shared = { user: user._id, isSample: true, expiresAt: user.expiresAt };
  const dated = ({ daysAgo: days, ...item }) => ({ ...item, ...shared, createdAt: daysAgo(days), updatedAt: daysAgo(days) });

  const [job] = await Job.insertMany([{ ...sample.job, ...shared, interviewDate: daysAgo(-sample.daysUntilInterview), createdAt: daysAgo(10) }], { timestamps: false });
  await Promise.all([
    Session.insertMany(
      sessions.map(({ skills, ...session }, index) => {
        const [technicalScore, communicationScore, confidenceScore, problemSolvingScore] = skills;
        // The later two interviews are tries at the technical round of the sample job.
        const round = index > 0 && { job: job._id, round: "2-technical", roundTitle: "Technical", company: job.company };
        return dated({ ...session, ...round, technicalScore, communicationScore, confidenceScore, problemSolvingScore });
      }),
      { timestamps: false }
    ),
    Attempt.insertMany(sample.attempts.map(dated), { timestamps: false }),
    Submission.insertMany(sample.submissions.map(dated), { timestamps: false }),
  ]);
}

const removeSamples = (user) => Promise.all([Job, Session, Attempt, Submission].map((model) => model.deleteMany({ user: user._id, isSample: true })));

module.exports = { createDemoUser, loadSamples, removeSamples };
