const mongoose = require("mongoose");

const score = { type: Number, default: 0, min: 0, max: 100 };
const text = { type: String, default: "" };

const answerSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    followUp: { type: Boolean, default: false },
    answer: text, // empty when the candidate skipped the question
    feedback: text,
    score,
    strengths: [String],
    weaknesses: [String],
    improvements: [String],
    betterAnswer: text,
    analysis: {
      type: new mongoose.Schema(
        {
          wordCount: Number,
          averageSentenceLength: Number,
          fillerCount: Number,
          fillers: [String],
          hasExample: Boolean,
        },
        { _id: false }
      ),
      default: undefined,
    },
  },
  { _id: false }
);

const sessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
    round: text,
    roundTitle: text,
    shareId: { type: String, index: { unique: true, sparse: true } },
    role: { type: String, required: true },
    difficulty: { type: String, default: "Intermediate" },
    experienceLevel: text,
    techStack: text,
    company: text,
    jobDescription: text,
    resumeText: text,
    practiceMode: { type: String, default: "standard" },
    targetedSkill: text,
    durationSeconds: { type: Number, default: 0 },
    focusMode: { type: Boolean, default: false },
    warningCount: { type: Number, default: 0 },
    questions: [answerSchema],
    feedback: text,
    score,
    technicalScore: score,
    communicationScore: score,
    confidenceScore: score,
    problemSolvingScore: score,
    strengths: [String],
    weaknesses: [String],
    improvements: [String],
    nextPracticePlan: [String],
    evaluatedBy: text,
    isSample: { type: Boolean, default: false },
    expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
);

sessionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Session", sessionSchema);
