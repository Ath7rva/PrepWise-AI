const crypto = require("crypto");
const User = require("../models/User");
const Session = require("../models/Session");
const samples = require("../data/sampleSessions.json");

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

/** Replace the sample reports of a demo account. They are only added on request. */
async function loadSamples(user) {
  await removeSamples(user);
  await Session.insertMany(
    samples.map(({ daysAgo, skills, ...sample }) => {
      const [technicalScore, communicationScore, confidenceScore, problemSolvingScore] = skills;
      const createdAt = new Date(Date.now() - daysAgo * 86400 * 1000);
      return {
        ...sample,
        technicalScore,
        communicationScore,
        confidenceScore,
        problemSolvingScore,
        user: user._id,
        isSample: true,
        expiresAt: user.expiresAt,
        createdAt,
        updatedAt: createdAt,
      };
    }),
    { timestamps: false }
  );
}

const removeSamples = (user) => Session.deleteMany({ user: user._id, isSample: true });

module.exports = { createDemoUser, loadSamples, removeSamples };
