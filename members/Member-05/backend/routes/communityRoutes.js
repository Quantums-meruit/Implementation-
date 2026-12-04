const express = require("express");
const mongoose = require("mongoose");
const Community = require("../models/Community");
const Membership = require("../models/Membership");
const requireAuth = require("../../../Member-04/backend/middleware/requireAuth");
const createNotification = require("../../../Member-09/backend/services/createNotification");

const router = express.Router();

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

router.get("/", async (req, res, next) => {
  try {
    const filter = { status: "active", visibility: "public" };
    if (req.query.category) filter.category = String(req.query.category).trim();
    if (req.query.q) filter.$text = { $search: String(req.query.q).trim() };

    const communities = await Community.find(filter)
      .select("name slug description category visibility coverImageUrl avatarImageUrl createdBy createdAt")
      .sort({ createdAt: -1 })
      .limit(40)
      .lean();

    res.json({ success: true, data: { communities }, message: "Communities loaded." });
  } catch (error) {
    next(error);
  }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const community = await Community.findOne({
      slug: req.params.slug,
      status: "active",
      visibility: "public"
    }).lean();

    if (!community) {
      return res.status(404).json({ success: false, data: null, message: "Community not found." });
    }

    res.json({ success: true, data: { community }, message: "Community loaded." });
  } catch (error) {
    next(error);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { name, description, category, visibility = "public" } = req.body || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanDescription = typeof description === "string" ? description.trim() : "";
    const cleanCategory = typeof category === "string" ? category.trim() : "";

    if (!cleanName || cleanName.length > 100 || cleanDescription.length < 20 ||
        cleanDescription.length > 1200 || !cleanCategory || cleanCategory.length > 60 ||
        !["public", "private"].includes(visibility)) {
      return res.status(400).json({
        success: false,
        data: null,
        message: "Provide a community name, a description of at least 20 characters, a category and a valid visibility."
      });
    }

    const baseSlug = slugify(cleanName);
    if (!baseSlug) {
      return res.status(400).json({ success: false, data: null, message: "Choose a community name containing letters or numbers." });
    }

    let slug = baseSlug;
    let suffix = 2;
    while (await Community.exists({ slug })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const community = await Community.create({
      name: cleanName,
      slug,
      description: cleanDescription,
      category: cleanCategory,
      visibility,
      createdBy: req.user._id
    });

    await Membership.create({
      community: community._id,
      user: req.user._id,
      role: "owner",
      status: "active"
    });

    res.status(201).json({ success: true, data: { community }, message: "Your community has been created." });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, data: null, message: "A community with that name already exists. Try a more specific name." });
    }
    next(error);
  }
});

router.post("/:id/join", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, data: null, message: "Invalid community identifier." });
    }

    const community = await Community.findOne({ _id: req.params.id, status: "active" });
    if (!community) {
      return res.status(404).json({ success: false, data: null, message: "Community not found." });
    }

    const requestedStatus = community.visibility === "private" ? "pending" : "active";
    const membership = await Membership.findOneAndUpdate(
      { community: community._id, user: req.user._id },
      { $setOnInsert: { role: "member", status: requestedStatus, joinedAt: new Date() } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    if (community.createdBy.toString() !== req.user._id.toString()) {
      await createNotification({ recipient: community.createdBy, actor: req.user._id, type: "membership", message: req.user.name + (membership.status === "pending" ? " requested to join " : " joined ") + community.name + ".", resourceType: "community", resourceId: community._id });
    }

    const message = membership.status === "pending"
      ? "Your request to join has been sent to the community moderators."
      : "You are now a member of this community.";

    res.status(200).json({ success: true, data: { membership }, message });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, data: null, message: "You already have a membership record for this community." });
    }
    next(error);
  }
});

module.exports = router;