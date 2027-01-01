const mongoose = require("mongoose");

const text = { type: String, default: "" };

const jobSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, required: true },
    company: text,
    description: text,
    interviewDate: Date,
    level: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Intermediate" },
    summary: text,
    coding: { type: Boolean, default: false },
    usedResume: { type: Boolean, default: false },
    skills: [new mongoose.Schema({ name: String, status: { type: String, enum: ["strong", "partial", "missing", "unknown"] }, note: text }, { _id: false })],
    rounds: [new mongoose.Schema({ key: String, type: { type: String, enum: ["screening", "technical", "behavioural", "design"] }, title: String, focus: text }, { _id: false })],
    isSample: { type: Boolean, default: false },
    expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
