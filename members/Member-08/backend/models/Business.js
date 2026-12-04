const mongoose = require("mongoose");

const businessSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  location: { type: String, required: true, trim: true, maxlength: 180 },
  website: { type: String, trim: true, maxlength: 300, default: "" },
  logoUrl: { type: String, default: "" },
  logoPublicId: { type: String, default: "" },
  coverImageUrl: { type: String, default: "" },
  coverImagePublicId: { type: String, default: "" },
  gallery: [{ url: { type: String, required: true }, publicId: { type: String, required: true }, altText: { type: String, maxlength: 160, default: "" } }],
  contactEmail: { type: String, trim: true, lowercase: true, maxlength: 254, default: "" },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewedAt: { type: Date, default: null }
}, { timestamps: true });

businessSchema.index({ name: "text", description: "text", category: "text", location: "text" });
module.exports = mongoose.models.Business || mongoose.model("Business", businessSchema);