const mongoose = require("mongoose");

const text = { type: String, default: "" };

/** A solution to a coding problem, with its review. */
const submissionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    problem: { type: String, required: true },
    language: { type: String, enum: ["javascript", "python"], required: true },
    code: { type: String, required: true },
    passed: { type: Number, required: true },
    total: { type: Number, required: true },
    score: { type: Number, min: 0, max: 100, required: true },
    summary: text,
    time: text,
    space: text,
    strengths: [String],
    improvements: [String],
    followUp: text,
    isSample: { type: Boolean, default: false },
    expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
);
submissionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Submission", submissionSchema);
