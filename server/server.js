require("dotenv").config({ quiet: true });

const missing = ["MONGO_URI", "JWT_SECRET", "OPENROUTER_API_KEY"].filter((key) => !process.env[key]);
if (missing.length) console.error(`Missing environment variables: ${missing.join(", ")}`);

const app = require("./app");
const { connect } = require("./config/db");

// Render and local development run this file. Vercel imports the exported app instead.
if (require.main === module) {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`PrepWise API on port ${port}`));
  connect().then(
    () => console.log("MongoDB connected"),
    (error) => console.error("MongoDB is not reachable yet:", error.name)
  );
}

module.exports = app;
