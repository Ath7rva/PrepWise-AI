const crypto = require("crypto");
const User = require("../models/User");
const Session = require("../models/Session");

const DEMO_HOURS = 24;

const answer = (question, text, score, feedback, betterAnswer) => ({
  question,
  answer: text,
  score,
  feedback,
  strengths: ["Answers the question that was asked"],
  weaknesses: ["No concrete example from a project"],
  improvements: ["Add one sentence on where you used this and what changed"],
  betterAnswer,
});

const SAMPLES = [
  {
    daysAgo: 9,
    role: "Frontend Developer",
    difficulty: "Beginner",
    scores: [54, 58, 60, 49, 48],
    feedback: "You know the vocabulary, but most answers stop at the definition. Interviewers will push for how and why.",
    questions: [
      answer(
        "What is the difference between state and props in React?",
        "Props come from the parent and state is inside the component.",
        58,
        "Correct but thin. It leaves out who can change each one and what triggers a render.",
        "Props are inputs a parent passes down, and the child cannot change them. State belongs to the component and changes through its setter. Both trigger a render. If two siblings need the same value, I lift the state to their parent."
      ),
      answer(
        "How would you find out why a page feels slow?",
        "I would check the network tab and make images smaller.",
        50,
        "A fair first step, but it guesses at the cause before measuring.",
        "I measure first with Lighthouse and the Performance panel to see whether it is network, JavaScript or layout. Then I fix the largest item, such as an oversized bundle or image, and measure again to prove it helped."
      ),
    ],
  },
  {
    daysAgo: 5,
    role: "Full Stack Developer",
    difficulty: "Intermediate",
    scores: [67, 70, 66, 62, 68],
    feedback: "Clearer structure than last time. Trade offs are still missing when you choose one approach over another.",
    questions: [
      answer(
        "How do you keep an API secure when it uses JSON Web Tokens?",
        "I sign the token with a secret, set an expiry, and check it in middleware on every protected route.",
        72,
        "Covers signing, expiry and middleware. Token theft and revocation did not come up.",
        "I sign tokens with a strong secret, keep them short lived, and verify them in middleware. Since a stolen token works until it expires, I pair short access tokens with refresh tokens I can revoke, and I never put sensitive data in the payload."
      ),
      answer(
        "When would you pick MongoDB over a relational database?",
        "When the data does not have a fixed shape, like storing interview sessions with nested questions.",
        64,
        "Good example. Add what you give up by choosing it.",
        "I pick it when a record is read and written as one document, like an interview session with its questions and feedback. If I needed many joins or strict constraints across tables, I would use PostgreSQL."
      ),
    ],
  },
  {
    daysAgo: 1,
    role: "Full Stack Developer",
    difficulty: "Intermediate",
    scores: [76, 79, 74, 70, 77],
    feedback: "Solid session. You explained decisions and gave a real example. Tighten the opening sentence of each answer.",
    questions: [
      answer(
        "Tell me about a bug that took you a long time to fix.",
        "Login failed in production but worked locally. I read the server logs and found the database connection was timing out. The cluster was paused, so I resumed it and added a health check that tests the database.",
        80,
        "A clear story with a cause, a fix and a prevention step.",
        "Lead with the impact: users could not log in. Then give the evidence that narrowed it down, the root cause, the fix, and the health check that stops it from going unnoticed again."
      ),
      answer(
        "How would you design rate limiting for a public endpoint?",
        "Count requests per IP in a time window and return 429 after the limit.",
        72,
        "Right core idea. Think about what happens with more than one server.",
        "I count requests per user or IP in a time window and return 429 with a retry time. With several servers the counter must live in shared storage such as Redis, or each server would allow the full limit."
      ),
    ],
  },
];

/** A private account with three clearly marked sample sessions. MongoDB deletes it all after a day. */
async function createDemoUser() {
  const expiresAt = new Date(Date.now() + DEMO_HOURS * 3600 * 1000);
  const user = await User.create({
    name: "Guest",
    email: `${crypto.randomUUID()}@demo.local`,
    password: "!", // never matches a bcrypt hash, so nobody can log in with it
    isDemo: true,
    expiresAt,
  });

  await Session.insertMany(
    SAMPLES.map(({ daysAgo, scores, ...sample }) => {
      const [score, technicalScore, communicationScore, confidenceScore, problemSolvingScore] = scores;
      const createdAt = new Date(Date.now() - daysAgo * 86400 * 1000);
      return {
        ...sample,
        user: user._id,
        isSample: true,
        expiresAt,
        score,
        technicalScore,
        communicationScore,
        confidenceScore,
        problemSolvingScore,
        durationSeconds: 540,
        strengths: ["Stays on topic", "Uses correct terms"],
        weaknesses: ["Examples are short"],
        improvements: ["Give one project example per answer"],
        nextPracticePlan: ["Rewrite your weakest answer in four sentences", "Say it out loud once", "Run another session on the same role"],
        createdAt,
        updatedAt: createdAt,
      };
    }),
    { timestamps: false }
  );
  return user;
}

module.exports = { createDemoUser, DEMO_HOURS };
