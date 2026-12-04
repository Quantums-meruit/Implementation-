const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.mosaic_session;
    if (!token) {
      return res.status(401).json({ success: false, data: null, message: "Please sign in to continue." });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user || user.status !== "active") {
      return res.status(401).json({ success: false, data: null, message: "Your session is no longer active." });
    }

    req.user = user;
    next();
  } catch (_error) {
    return res.status(401).json({ success: false, data: null, message: "Your session is invalid or has expired." });
  }
}

module.exports = requireAuth;