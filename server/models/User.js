const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    resume: { name: { type: String, default: "" }, text: { type: String, default: "" } },
    isDemo: { type: Boolean, default: false },
    // Set only on demo accounts. MongoDB removes the document once this passes.
    expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
