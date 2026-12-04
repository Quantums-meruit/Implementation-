const express = require("express");
const mongoose = require("mongoose");
const Event = require("../models/Event");
const EventRegistration = require("../models/EventRegistration");
const requireAuth = require("../../../Member-04/backend/middleware/requireAuth");
const createNotification = require("../../../Member-09/backend/services/createNotification");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const events = await Event.find({ status: "published", endsAt: { $gte: new Date() } })
      .populate("organizer", "name avatarUrl")
      .populate("community", "name slug")
      .sort({ startsAt: 1 })
      .limit(40)
      .lean();
    res.json({ success: true, data: { events }, message: "Upcoming events loaded." });
  } catch (error) { next(error); }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { title, description, startsAt, endsAt, venue = "Online", capacity = null } = req.body || {};
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (typeof title !== "string" || !title.trim() || title.trim().length > 140 ||
        typeof description !== "string" || description.trim().length < 20 || description.trim().length > 4000 ||
        !Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start || start <= new Date() ||
        (capacity !== null && (!Number.isInteger(capacity) || capacity < 1))) {
      return res.status(400).json({ success: false, data: null, message: "Provide a valid title, description, future start/end times and optional positive capacity." });
    }

    const event = await Event.create({ title: title.trim(), description: description.trim(), organizer: req.user._id, startsAt: start, endsAt: end, venue, capacity });
    res.status(201).json({ success: true, data: { event }, message: "Event created." });
  } catch (error) { next(error); }
});

router.post("/:id/register", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, data: null, message: "Invalid event identifier." });
    const event = await Event.findOne({ _id: req.params.id, status: "published", startsAt: { $gt: new Date() } });
    if (!event) return res.status(404).json({ success: false, data: null, message: "Upcoming event not found." });

    const existing = await EventRegistration.findOne({ event: event._id, user: req.user._id });
    if (existing?.status === "registered" || existing?.status === "attended") {
      return res.status(409).json({ success: false, data: { registration: existing }, message: "You are already registered for this event." });
    }

    const availableEvent = await Event.findOneAndUpdate(
      { _id: event._id, status: "published", $expr: { $or: [{ $eq: ["$capacity", null] }, { $lt: ["$registeredCount", "$capacity"] }] } },
      { $inc: { registeredCount: 1 } },
      { new: true }
    );
    if (!availableEvent) return res.status(409).json({ success: false, data: null, message: "This event has reached its registration capacity." });

    try {
      const registration = await EventRegistration.findOneAndUpdate(
        { event: event._id, user: req.user._id },
        { $set: { status: "registered" } },
        { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
      );
      await createNotification({ recipient: event.organizer, actor: req.user._id, type: "event", message: req.user.name + " registered for " + event.title + ".", resourceType: "event", resourceId: event._id });
      return res.status(201).json({ success: true, data: { registration, registeredCount: availableEvent.registeredCount }, message: "You're registered for this event." });
    } catch (error) {
      await Event.updateOne({ _id: event._id }, { $inc: { registeredCount: -1 } });
      throw error;
    }
  } catch (error) { next(error); }
});

router.delete("/:id/register", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, data: null, message: "Invalid event identifier." });
    const registration = await EventRegistration.findOneAndUpdate(
      { event: req.params.id, user: req.user._id, status: "registered" },
      { $set: { status: "cancelled" } },
      { new: true }
    );
    if (!registration) return res.status(404).json({ success: false, data: null, message: "Active registration not found." });
    await Event.updateOne({ _id: req.params.id, registeredCount: { $gt: 0 } }, { $inc: { registeredCount: -1 } });
    res.json({ success: true, data: { registration }, message: "Your event registration has been cancelled." });
  } catch (error) { next(error); }
});

module.exports = router;