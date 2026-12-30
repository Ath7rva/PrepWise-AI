const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const { connect, requireDatabase } = require("./config/db");
const { AiUnavailable } = require("./services/ai");
const routes = require("./routes");

const allowedOrigins = [
  "https://prep-wise-ai-opal.vercel.app",
  ...(process.env.CLIENT_URL || "").split(",").map((url) => url.trim()).filter(Boolean),
  ...(process.env.NODE_ENV === "production" ? [] : ["http://localhost:5173", "http://127.0.0.1:5173"]),
];
// Vercel previews of this project only
const previewOrigin = /^https:\/\/prep-wise-[a-z0-9-]*salunkeatharva07-8745s-projects\.vercel\.app$/;

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: (origin, done) => done(null, !origin || allowedOrigins.includes(origin) || previewOrigin.test(origin)) }));
app.use(express.json({ limit: "200kb" }));

app.get("/", (req, res) => res.json({ name: "PrepWise AI API", health: "/health" }));

// Really asks the database. A health check that only proves Node is running hid a dead database before.
app.get("/health", async (req, res) => {
  try {
    await connect();
    await mongoose.connection.db.admin().ping();
    res.json({ status: "ok", database: "ok" });
  } catch {
    res.status(503).json({ status: "degraded", database: "unreachable" });
  }
});

app.use("/api", requireDatabase, routes);
app.use((req, res) => res.status(404).json({ message: "Not found" }));

// Express 5 forwards rejected promises here, so controllers need no try/catch.
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  if (error instanceof AiUnavailable) return res.status(503).json({ message: error.message });
  if (error.type === "entity.too.large") return res.status(413).json({ message: "That is too much text to send at once." });
  if (error.type === "entity.parse.failed") return res.status(400).json({ message: "The request is not valid JSON." });
  console.error("unhandled_error", req.method, req.path, error);
  res.status(500).json({ message: "Something went wrong on our side. Please try again." });
});

module.exports = app;
