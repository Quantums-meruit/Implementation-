const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();
const cookieName = "mosaic_session";
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/"
});

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,\n    coverImageUrl: user.coverImageUrl,
    bio: user.bio,
    location: user.location,
    role: user.role
  };
}

function issueSession(user, res) {
  const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie(cookieName, token, cookieOptions());
}

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!cleanName || cleanName.length > 80 || !/^\S+@\S+\.\S+$/.test(cleanEmail) || cleanEmail.length > 254 ||
        typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({ success: false, data: null, message: "Enter a valid name, email and password of at least 8 characters." });
    }

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(409).json({ success: false, data: null, message: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: cleanName, email: cleanEmail, passwordHash });
    issueSession(user, res);
    return res.status(201).json({ success: true, data: { user: publicUser(user) }, message: "Your MosaicLink account is ready." });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, data: null, message: "An account with this email already exists." });
    }
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = req.body?.password;
    if (!email || typeof password !== "string" || !password) {
      return res.status(400).json({ success: false, data: null, message: "Email and password are required." });
    }

    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ success: false, data: null, message: "Email or password is incorrect." });
    }
    if (user.status !== "active") {
      return res.status(403).json({ success: false, data: null, message: "This account is currently unavailable." });
    }

    issueSession(user, res);
    return res.json({ success: true, data: { user: publicUser(user) }, message: "Welcome back." });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie(cookieName, { ...cookieOptions(), maxAge: undefined });
  res.json({ success: true, data: null, message: "You have been signed out." });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ success: true, data: { user: publicUser(req.user) }, message: "Session restored." });
});


router.patch("/me", requireAuth, async (req, res, next) => {
  try {
    const updates = {};
    if (req.body?.name !== undefined) {
      const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
      if (!name || name.length > 80) {
        return res.status(400).json({ success: false, data: null, message: "Your name must contain between 1 and 80 characters." });
      }
      updates.name = name;
    }
    if (req.body?.bio !== undefined) {
      if (typeof req.body.bio !== "string" || req.body.bio.length > 500) {
        return res.status(400).json({ success: false, data: null, message: "Your bio must be 500 characters or fewer." });
      }
      updates.bio = req.body.bio.trim();
    }
    if (req.body?.location !== undefined) {
      if (typeof req.body.location !== "string" || req.body.location.length > 120) {
        return res.status(400).json({ success: false, data: null, message: "Your location must be 120 characters or fewer." });
      }
      updates.location = req.body.location.trim();
    }
    if (req.body?.avatarUrl !== undefined) {
      if (typeof req.body.avatarUrl !== "string" || (req.body.avatarUrl && (!/^https:\/\//i.test(req.body.avatarUrl) || req.body.avatarUrl.length > 500))) {
        return res.status(400).json({ success: false, data: null, message: "Your avatar must be a valid HTTPS image URL." });
      }
      updates.avatarUrl = req.body.avatarUrl;
    }
    if (!Object.keys(updates).length) {
      return res.status(400).json({ success: false, data: null, message: "Provide at least one profile field to update." });
    }

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true });
    return res.json({ success: true, data: { user: publicUser(user) }, message: "Your profile has been updated." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;