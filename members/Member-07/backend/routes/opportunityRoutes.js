const express = require("express");
const mongoose = require("mongoose");
const Opportunity = require("../models/Opportunity");
const OpportunityApplication = require("../models/OpportunityApplication");
const requireAuth = require("../../../Member-04/backend/middleware/requireAuth");
const createNotification = require("../../../Member-09/backend/services/createNotification");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const filter = { status: "open", $or: [{ deadline: null }, { deadline: { $gte: new Date() } }] };
    if (req.query.category) filter.category = String(req.query.category);
    const opportunities = await Opportunity.find(filter)
      .populate("createdBy", "name")
      .sort({ createdAt: -1 })
      .limit(40)
      .lean();
    res.json({ success: true, data: { opportunities }, message: "Opportunities loaded." });
  } catch (error) { next(error); }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { title, description, organization, category = "other", location = "Remote", applicationUrl = "", deadline = null } = req.body || {};
    const allowed = ["job", "internship", "scholarship", "volunteering", "grant", "other"];
    const parsedDeadline = deadline ? new Date(deadline) : null;
    if (typeof title !== "string" || !title.trim() || title.trim().length > 140 ||
        typeof description !== "string" || description.trim().length < 20 || description.trim().length > 4000 ||
        typeof organization !== "string" || !organization.trim() || organization.trim().length > 140 ||
        !allowed.includes(category) || (deadline && !Number.isFinite(parsedDeadline.getTime())) ||
        typeof applicationUrl !== "string" || applicationUrl.length > 500) {
      return res.status(400).json({ success: false, data: null, message: "Check the opportunity title, description, organization, category and deadline." });
    }
    const opportunity = await Opportunity.create({
      title: title.trim(), description: description.trim(), organization: organization.trim(),
      category, location: String(location).trim().slice(0, 140), applicationUrl,
      deadline: parsedDeadline, createdBy: req.user._id
    });
    res.status(201).json({ success: true, data: { opportunity }, message: "Opportunity published." });
  } catch (error) { next(error); }
});

router.post("/:id/apply", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, data: null, message: "Invalid opportunity identifier." });
    const opportunity = await Opportunity.findOne({ _id: req.params.id, status: "open" });
    if (!opportunity) return res.status(404).json({ success: false, data: null, message: "Opportunity is no longer open." });
    if (opportunity.deadline && opportunity.deadline < new Date()) return res.status(400).json({ success: false, data: null, message: "The application deadline has passed." });

    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (message.length > 2000) return res.status(400).json({ success: false, data: null, message: "Your application note is too long." });

    const application = await OpportunityApplication.findOneAndUpdate(
      { opportunity: opportunity._id, applicant: req.user._id },
      { $set: { message, status: "submitted" } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    await createNotification({ recipient: opportunity.createdBy, actor: req.user._id, type: "opportunity", message: req.user.name + " expressed interest in " + opportunity.title + ".", resourceType: "opportunity", resourceId: opportunity._id });
    res.status(201).json({ success: true, data: { application }, message: "Your interest has been submitted." });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, data: null, message: "You have already applied to this opportunity." });
    next(error);
  }
});

module.exports = router;