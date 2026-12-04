const express = require("express");
const mongoose = require("mongoose");
const Business = require("../models/Business");
const requireAuth = require("../../../Member-04/backend/middleware/requireAuth");
const requireRole = require("../../../Member-09/backend/middleware/requireRole");
const createNotification = require("../../../Member-09/backend/services/createNotification");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const filter = { status: "approved" };
    if (req.query.category) filter.category = String(req.query.category).trim();
    if (req.query.q) filter.$text = { $search: String(req.query.q).trim() };
    if (req.query.location) filter.location = String(req.query.location).trim();

    const businesses = await Business.find(filter)
      .select("name description category location website contactEmail logoUrl coverImageUrl gallery createdAt submittedBy")
      .sort({ createdAt: -1 })
      .limit(40)
      .lean();

    res.json({ success: true, data: { businesses }, message: "Directory listings loaded." });
  } catch (error) { next(error); }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { name, description, category, location, website = "", contactEmail = "" } = req.body || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanDescription = typeof description === "string" ? description.trim() : "";
    const cleanCategory = typeof category === "string" ? category.trim() : "";
    const cleanLocation = typeof location === "string" ? location.trim() : "";

    const validWebsite = !website || (typeof website === "string" && /^https?:\/\//i.test(website) && website.length <= 300);
    const validEmail = !contactEmail || (typeof contactEmail === "string" && /^\S+@\S+\.\S+$/.test(contactEmail) && contactEmail.length <= 254);

    if (!cleanName || cleanName.length > 140 || cleanDescription.length < 20 || cleanDescription.length > 2000 ||
        !cleanCategory || cleanCategory.length > 80 || !cleanLocation || cleanLocation.length > 180 ||
        !validWebsite || !validEmail) {
      return res.status(400).json({ success: false, data: null, message: "Provide a valid name, description, category, location and optional website/contact email." });
    }

    const business = await Business.create({
      name: cleanName,
      description: cleanDescription,
      category: cleanCategory,
      location: cleanLocation,
      website,
      contactEmail: typeof contactEmail === "string" ? contactEmail.trim().toLowerCase() : "",
      submittedBy: req.user._id,
      status: "pending"
    });

    res.status(201).json({ success: true, data: { business }, message: "Your listing was submitted for review." });
  } catch (error) { next(error); }
});


router.get("/pending", requireAuth, requireRole("admin", "moderator"), async (_req, res, next) => {
  try {
    const businesses = await Business.find({ status: "pending" })
      .populate("submittedBy", "name email")
      .sort({ createdAt: 1 })
      .limit(60)
      .lean();
    res.json({ success: true, data: { businesses }, message: "Pending directory listings loaded." });
  } catch (error) { next(error); }
});

router.patch("/:id/review", requireAuth, requireRole("admin", "moderator"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, data: null, message: "Invalid listing identifier." });
    }
    const { status } = req.body || {};
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, data: null, message: "Choose approved or rejected." });
    }
    const business = await Business.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { $set: { status, reviewedBy: req.user._id, reviewedAt: new Date() } },
      { new: true, runValidators: true }
    );
    if (!business) return res.status(404).json({ success: false, data: null, message: "Pending listing not found." });
    await createNotification({ recipient: business.submittedBy, actor: req.user._id, type: "moderation", message: "Your directory listing was " + status + ".", resourceType: "business", resourceId: business._id });
    res.json({ success: true, data: { business }, message: "Directory listing " + status + "." });
  } catch (error) { next(error); }
});

module.exports = router;