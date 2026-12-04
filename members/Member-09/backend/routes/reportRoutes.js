const express = require("express");
const mongoose = require("mongoose");
const Report = require("../models/Report");
const requireAuth = require("../../../Member-04/backend/middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const createNotification = require("../services/createNotification");
const User = require("../../../Member-04/backend/models/User");
const Community = require("../../../Member-05/backend/models/Community");
const Post = require("../../../Member-06/backend/models/Post");
const Comment = require("../../../Member-06/backend/models/Comment");
const Event = require("../../../Member-07/backend/models/Event");
const Opportunity = require("../../../Member-07/backend/models/Opportunity");
const Business = require("../../../Member-08/backend/models/Business");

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
    const { status, reviewNote = "", action = "" } = req.body || {};
    if (!statuses.includes(status) || typeof reviewNote !== "string" || reviewNote.length > 1200) {
      return res.status(400).json({ success: false, data: null, message: "Choose a valid moderation status and review note." });
    }

    const currentReport = await Report.findOne({ _id: req.params.id, status: { $in: ["open", "reviewing"] } });
    if (!currentReport) return res.status(404).json({ success: false, data: null, message: "Open report not found." });

    const moderationActions = {
      user: { suspend: User },
      community: { suspend: Community },
      post: { hide: Post },
      comment: { hide: Comment },
      event: { cancel: Event },
      business: { reject: Business },
      opportunity: { close: Opportunity }
    };
    if (action) {
      const targetModel = moderationActions[currentReport.targetType]?.[action];
      if (!targetModel) {
        return res.status(400).json({ success: false, data: null, message: "That moderation action is not available for this item." });
      }
      const targetStatus = { suspend: "suspended", hide: "hidden", cancel: "cancelled", reject: "rejected", close: "closed" }[action];
      const target = await targetModel.findByIdAndUpdate(
        currentReport.targetId,
        { $set: { status: targetStatus } },
        { new: true, runValidators: true }
      );
      if (!target) return res.status(404).json({ success: false, data: null, message: "The reported item could not be found." });
    }

    const report = await Report.findByIdAndUpdate(
      currentReport._id,
      { $set: { status, reviewNote: reviewNote.trim(), reviewedBy: req.user._id, moderationAction: action, reviewedAt: new Date() } },
      { new: true, runValidators: true }
    ).populate("reporter", "name email").populate("reviewedBy", "name");
    if (!report) return res.status(404).json({ success: false, data: null, message: "Open report not found." });
    await createNotification({ recipient: report.reporter, actor: req.user._id, type: "moderation", message: "A moderator reviewed your report. Status: " + report.status + ".", resourceType: "report", resourceId: report._id });
    res.json({ success: true, data: { report }, message: "Moderation decision saved." });
  } catch (error) { next(error); }
});

module.exports = router;