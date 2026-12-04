const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const mongoose = require("mongoose");

const requireAuth = require("../../../members/Member-04/backend/middleware/requireAuth");
const User = require("../../../members/Member-04/backend/models/User");
const Community = require("../../../members/Member-05/backend/models/Community");
const Membership = require("../../../members/Member-05/backend/models/Membership");
const Event = require("../../../members/Member-07/backend/models/Event");
const Business = require("../../../members/Member-08/backend/models/Business");

const router = express.Router();
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_GALLERY_IMAGES = 8;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return callback(new Error("Choose a JPG, PNG or WebP image."));
    }
    callback(null, true);
  }
});

function imageSignature(buffer) {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

function ensureCloudinary(res) {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    res.status(503).json({ success: false, data: null, message: "Image uploads are not configured yet. Add the Cloudinary credentials to the backend environment." });
    return false;
  }
  cloudinary.config({ cloud_name: CLOUDINARY_CLOUD_NAME, api_key: CLOUDINARY_API_KEY, api_secret: CLOUDINARY_API_SECRET, secure: true });
  return true;
}

function uploadImage(file, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder: `mosaiclink/${folder}`,
      resource_type: "image",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation: [{ quality: "auto", fetch_format: "auto" }]
    }, (error, result) => error ? reject(error) : resolve(result));
    stream.end(file.buffer);
  });
}

async function removeOldImage(publicId) {
  if (!publicId) return;
  try { await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true }); }
  catch (error) { console.error("Unable to remove replaced Cloudinary image:", error.message); }
}

function respond(res, data, message) {
  return res.json({ success: true, data, message });
}

function uploadError(error, _req, res, next) {
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE" ? "Images must be 5 MB or smaller." : "The image upload could not be processed.";
    return res.status(400).json({ success: false, data: null, message });
  }
  if (error) return res.status(400).json({ success: false, data: null, message: error.message || "The image upload could not be processed." });
  next();
}

async function requireImage(req, res, next) {
  if (!req.file) return res.status(400).json({ success: false, data: null, message: "Choose an image to upload." });
  const actualType = imageSignature(req.file.buffer);
  if (!actualType || actualType !== req.file.mimetype) {
    return res.status(400).json({ success: false, data: null, message: "The file contents do not match a supported image type." });
  }
  next();
}

function isModerator(user) {
  return ["admin", "moderator"].includes(user.role);
}

async function uploadToField({ req, res, document, folder, urlField, publicIdField }) {
  if (!ensureCloudinary(res)) return;
  let uploaded;
  try {
    uploaded = await uploadImage(req.file, folder);
    const oldPublicId = document[publicIdField];
    document[urlField] = uploaded.secure_url;
    document[publicIdField] = uploaded.public_id;
    await document.save();
    await removeOldImage(oldPublicId);
    return respond(res, { imageUrl: uploaded.secure_url }, "Image uploaded successfully.");
  } catch (error) {
    if (uploaded?.public_id) await removeOldImage(uploaded.public_id);
    throw error;
  }
}

router.post("/profile/:slot", requireAuth, upload.single("image"), uploadError, requireImage, async (req, res, next) => {
  try {
    const fields = {
      avatar: ["avatarUrl", "avatarPublicId"],
      cover: ["coverImageUrl", "coverImagePublicId"]
    };
    const selected = fields[req.params.slot];
    if (!selected) return res.status(404).json({ success: false, data: null, message: "Profile image type not found." });
    return await uploadToField({ req, res, document: req.user, folder: `profiles/${req.user._id}`, urlField: selected[0], publicIdField: selected[1] });
  } catch (error) { next(error); }
});

router.delete("/profile/:slot", requireAuth, async (req, res, next) => {
  try {
    const fields = { avatar: ["avatarUrl", "avatarPublicId"], cover: ["coverImageUrl", "coverImagePublicId"] };
    const selected = fields[req.params.slot];
    if (!selected) return res.status(404).json({ success: false, data: null, message: "Profile image type not found." });
    const [urlField, publicIdField] = selected;
    const oldPublicId = req.user[publicIdField];
    if (oldPublicId && !ensureCloudinary(res)) return;
    req.user[urlField] = "";
    req.user[publicIdField] = "";
    await req.user.save();
    await removeOldImage(oldPublicId);
    return respond(res, { imageUrl: "" }, "Profile image removed.");
  } catch (error) { next(error); }
});

router.post("/communities/:id/:slot", requireAuth, upload.single("image"), uploadError, requireImage, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, data: null, message: "Invalid community identifier." });
    const fields = { cover: ["coverImageUrl", "coverImagePublicId"], avatar: ["avatarImageUrl", "avatarImagePublicId"] };
    const selected = fields[req.params.slot];
    if (!selected) return res.status(404).json({ success: false, data: null, message: "Community image type not found." });
    const community = await Community.findById(req.params.id);
    if (!community) return res.status(404).json({ success: false, data: null, message: "Community not found." });
    const membership = await Membership.findOne({ community: community._id, user: req.user._id, status: "active", role: { $in: ["owner", "moderator"] } });
    if (!membership && !isModerator(req.user)) return res.status(403).json({ success: false, data: null, message: "Only community owners, moderators or platform moderators can change these images." });
    return await uploadToField({ req, res, document: community, folder: `communities/${community._id}`, urlField: selected[0], publicIdField: selected[1] });
  } catch (error) { next(error); }
});

router.delete("/communities/:id/:slot", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, data: null, message: "Invalid community identifier." });
    const fields = { cover: ["coverImageUrl", "coverImagePublicId"], avatar: ["avatarImageUrl", "avatarImagePublicId"] };
    const selected = fields[req.params.slot];
    if (!selected) return res.status(404).json({ success: false, data: null, message: "Community image type not found." });
    const community = await Community.findById(req.params.id);
    if (!community) return res.status(404).json({ success: false, data: null, message: "Community not found." });
    const membership = await Membership.findOne({ community: community._id, user: req.user._id, status: "active", role: { $in: ["owner", "moderator"] } });
    if (!membership && !isModerator(req.user)) return res.status(403).json({ success: false, data: null, message: "You are not allowed to change these community images." });
    const oldPublicId = community[selected[1]];
    if (oldPublicId && !ensureCloudinary(res)) return;
    community[selected[0]] = "";
    community[selected[1]] = "";
    await community.save();
    await removeOldImage(oldPublicId);
    return respond(res, { imageUrl: "" }, "Community image removed.");
  } catch (error) { next(error); }
});

router.post("/businesses/:id/:slot", requireAuth, upload.single("image"), uploadError, requireImage, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, data: null, message: "Invalid business identifier." });
    const business = await Business.findById(req.params.id);
    if (!business) return res.status(404).json({ success: false, data: null, message: "Business listing not found." });
    if (business.submittedBy.toString() !== req.user._id.toString() && !isModerator(req.user)) {
      return res.status(403).json({ success: false, data: null, message: "Only the listing owner or a platform moderator can change these images." });
    }
    if (!ensureCloudinary(res)) return;
    const slot = req.params.slot;
    if (slot === "gallery") {
      if (business.gallery.length >= MAX_GALLERY_IMAGES) return res.status(400).json({ success: false, data: null, message: `A business gallery can contain up to ${MAX_GALLERY_IMAGES} images.` });
      const uploaded = await uploadImage(req.file, `businesses/${business._id}/gallery`);
      try {
        business.gallery.push({ url: uploaded.secure_url, publicId: uploaded.public_id });
        await business.save();
      } catch (error) { await removeOldImage(uploaded.public_id); throw error; }
      return respond(res, { imageUrl: uploaded.secure_url, gallery: business.gallery }, "Gallery image added.");
    }
    const fields = { logo: ["logoUrl", "logoPublicId"], cover: ["coverImageUrl", "coverImagePublicId"] };
    const selected = fields[slot];
    if (!selected) return res.status(404).json({ success: false, data: null, message: "Business image type not found." });
    return await uploadToField({ req, res, document: business, folder: `businesses/${business._id}`, urlField: selected[0], publicIdField: selected[1] });
  } catch (error) { next(error); }
});

router.delete("/businesses/:id/:slot", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, data: null, message: "Invalid business identifier." });
    const business = await Business.findById(req.params.id);
    if (!business) return res.status(404).json({ success: false, data: null, message: "Business listing not found." });
    if (business.submittedBy.toString() !== req.user._id.toString() && !isModerator(req.user)) return res.status(403).json({ success: false, data: null, message: "You are not allowed to change these business images." });
    const slot = req.params.slot;
    if (slot === "gallery") {
      const publicId = typeof req.body?.publicId === "string" ? req.body.publicId : "";
      const image = business.gallery.find(item => item.publicId === publicId);
      if (!image) return res.status(404).json({ success: false, data: null, message: "Gallery image not found." });
      if (!ensureCloudinary(res)) return;
      business.gallery.pull({ _id: image._id });
      await business.save();
      await removeOldImage(publicId);
      return respond(res, { gallery: business.gallery }, "Gallery image removed.");
    }
    const fields = { logo: ["logoUrl", "logoPublicId"], cover: ["coverImageUrl", "coverImagePublicId"] };
    const selected = fields[slot];
    if (!selected) return res.status(404).json({ success: false, data: null, message: "Business image type not found." });
    const oldPublicId = business[selected[1]];
    if (oldPublicId && !ensureCloudinary(res)) return;
    business[selected[0]] = "";
    business[selected[1]] = "";
    await business.save();
    await removeOldImage(oldPublicId);
    return respond(res, { imageUrl: "" }, "Business image removed.");
  } catch (error) { next(error); }
});

router.post("/events/:id/cover", requireAuth, upload.single("image"), uploadError, requireImage, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, data: null, message: "Invalid event identifier." });
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, data: null, message: "Event not found." });
    if (event.organizer.toString() !== req.user._id.toString() && !isModerator(req.user)) return res.status(403).json({ success: false, data: null, message: "Only the event organizer or a platform moderator can change this image." });
    return await uploadToField({ req, res, document: event, folder: `events/${event._id}`, urlField: "coverImageUrl", publicIdField: "coverImagePublicId" });
  } catch (error) { next(error); }
});

router.delete("/events/:id/cover", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, data: null, message: "Invalid event identifier." });
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, data: null, message: "Event not found." });
    if (event.organizer.toString() !== req.user._id.toString() && !isModerator(req.user)) return res.status(403).json({ success: false, data: null, message: "You are not allowed to change this event image." });
    const oldPublicId = event.coverImagePublicId;
    if (oldPublicId && !ensureCloudinary(res)) return;
    event.coverImageUrl = "";
    event.coverImagePublicId = "";
    await event.save();
    await removeOldImage(oldPublicId);
    return respond(res, { imageUrl: "" }, "Event image removed.");
  } catch (error) { next(error); }
});

module.exports = router;
