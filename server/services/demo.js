const crypto = require("crypto");
const User = require("../models/User");
const Session = require("../models/Session");
const samples = require("../data/sampleSessions.json");

const DEMO_HOURS = 24;

/** Create an isolated demo account with sample reports. TTL indexes remove it after 24 hours. */
async function createDemoUser() {
  const expiresAt = new Date(Date.now() + DEMO_HOURS * 3600 * 1000);
  const user = await User.create({
    name: "Guest",
    email: `${crypto.randomUUID()}@demo.local`,
    password: "!", // not a valid bcrypt hash, so password login is impossible
    isDemo: true,
    expiresAt,
  });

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
        expiresAt,
        createdAt,
        updatedAt: createdAt,
      };
    }),
    { timestamps: false }
  );
  return user;
}

module.exports = { createDemoUser, DEMO_HOURS };
