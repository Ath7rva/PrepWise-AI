const jwt = require("jsonwebtoken");
const User = require("../models/User");

/** Load the signed in user. A deleted or expired demo account stops working at once. */
const protect = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) return res.status(401).json({ message: "Please sign in." });

  let id;
  try {
    ({ id } = jwt.verify(token, process.env.JWT_SECRET));
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }

  const user = await User.findById(id).select("name email resume isDemo expiresAt");
  if (!user) return res.status(401).json({ message: "This account no longer exists." });
  req.user = user;
  next();
};

module.exports = { protect };
