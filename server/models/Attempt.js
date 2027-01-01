const mongoose = require("mongoose");

const text = { type: String, default: "" };

/** One answer to a single practice question. */
const attemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    score: { type: Number, min: 0, max: 100, required: true },
    feedback: text,
    strengths: [String],
    gaps: [String],
    betterAnswer: text,
    isSample: { type: Boolean, default: false },
    expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
);
attemptSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Attempt", attemptSchema);
