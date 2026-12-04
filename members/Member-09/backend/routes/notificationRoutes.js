const express = require("express");
const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const requireAuth = require("../../../Member-04/backend/middleware/requireAuth");

const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(30, Math.max(1, Number.parseInt(req.query.limit, 10) || 15));
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ recipient: req.user._id })
        .populate("actor", "name avatarUrl")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Notification.countDocuments({ recipient: req.user._id, readAt: null })
    ]);
    res.json({ success: true, data: { notifications, unreadCount, page, limit }, message: "Notifications loaded." });
  } catch (error) { next(error); }
});

router.patch("/:id/read", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, data: null, message: "Invalid notification identifier." });
    }
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { $set: { readAt: new Date() } },
      { new: true }
    );
    if (!notification) return res.status(404).json({ success: false, data: null, message: "Notification not found." });
    res.json({ success: true, data: { notification }, message: "Notification marked as read." });
  } catch (error) { next(error); }
});

router.patch("/read-all", requireAuth, async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, readAt: null }, { $set: { readAt: new Date() } });
    res.json({ success: true, data: null, message: "All notifications marked as read." });
  } catch (error) { next(error); }
});

module.exports = router;