const mongoose = require("mongoose");

// Fail in seconds with a clear 503. The default is to hold every query for ten
// seconds and then leak "users.findOne() buffering timed out" to the visitor.
mongoose.set("bufferCommands", false);
mongoose.set("sanitizeFilter", true);
// Indexes are built in open() below, once there is a connection to build them on.
mongoose.set("autoIndex", false);

let ready = null;

async function open() {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 6000 });
  // Unique emails and the expiry of demo data both depend on indexes.
  await Promise.all(Object.values(mongoose.models).map((model) => model.createIndexes()));
}

/** Connect once and share the connection. Cheap to call on every request. */
function connect() {
  if (ready && mongoose.connection.readyState === 0) ready = null;
  ready ??= open().catch((error) => {
    ready = null; // let the next request try again
    throw error;
  });
  return ready;
}

async function requireDatabase(req, res, next) {
  try {
    await connect();
  } catch (error) {
    console.error("database_unavailable", error.name, error.message);
    return res.status(503).json({ message: "The database is not reachable right now. Please try again in a minute." });
  }
  next();
}

module.exports = { connect, requireDatabase };
