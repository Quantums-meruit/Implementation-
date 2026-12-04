const express = require("express");
const mongoose = require("mongoose");
const Report = require("../models/Report");
const requireAuth = require("../../../Member-04/backend/middleware/requireAuth");
const requireRole = require("../middleware/requireRole");

const router = express.Router();
const targetTypes = ["user", "community", "post", "comment", "event", "business", "opportunity"];
const reasons = ["spam", "harassment", "misinformation", "inappropriate", "fraud", "other"];
const statuses = ["reviewing", "resolved", "dismissed"];

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { targetType, targetId, reason, details = "" } = req.body || {};
    if (!targetTypes.includes(targetType) || !mongoose.isValidObjectId(targetId) ||
        !reasons.includes(reason) || typeof details !== "string" || details.length > 1200) {
      return res.status(400).json({ success: false, data: null, message: "Provide a valid item, reason and optional details." });
    }
    if (targetType === "user" && targetId === req.user._id.toString()) {
      return res.status(400).json({ success: false, data: null, message: "You cannot report your own account." });
    }

    const existing = await Report.findOne({
      reporter: req.user._id, targetType, targetId, status: { $in: ["open", "reviewing"] }
    });
    if (existing) {
      return res.status(409).json({ success: false, data: { report: existing }, message: "You have already reported this item." });
    }

    const report = await Report.create({
      reporter: req.user._id, targetType, targetId, reason, details: details.trim()
    });
    res.status(201).json({ success: true, data: { report }, message: "Thank you. Your report has been sent to the moderation team." });
  } catch (error) { next(error); }
});

router.get("/", requireAuth, requireRole("admin", "moderator"), async (req, res, next) => {
  try {
    const status = statuses.includes(req.query.status) ? req.query.status : "open";
    const reports = await Report.find({ status })
      .populate("reporter", "name email")
      .populate("reviewedBy", "name")
      .sort({ createdAt: 1 })
      .limit(60)
      .lean();
    res.json({ success: true, data: { reports }, message: "Moderation queue loaded." });
  } catch (error) { next(error); }
});

router.patch("/:id", requireAuth, requireRole("admin", "moderator"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, data: null, message: "Invalid report identifier." });
    }
    const { status, reviewNote = "" } = req.body || {};
    if (!statuses.includes(status) || typeof reviewNote !== "string" || reviewNote.length > 1200) {
      return res.status(400).json({ success: false, data: null, message: "Choose a valid moderation status and review note." });
    }
    const report = await Report.findOneAndUpdate(
      { _id: req.params.id, status: { $in: ["open", "reviewing"] } },
      { $set: { status, reviewNote: reviewNote.trim(), reviewedBy: req.user._id } },
      { new: true, runValidators: true }
    ).populate("reporter", "name email").populate("reviewedBy", "name");
    if (!report) return res.status(404).json({ success: false, data: null, message: "Open report not found." });
    res.json({ success: true, data: { report }, message: "Moderation decision saved." });
  } catch (error) { next(error); }
});

module.exports = router;