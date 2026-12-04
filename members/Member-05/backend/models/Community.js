const mongoose = require("mongoose");

const communitySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true, trim: true, maxlength: 1200 },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  visibility: { type: String, enum: ["public", "private"], default: "public" },
  coverImageUrl: { type: String, default: "" },
  coverImagePublicId: { type: String, default: "" },
  avatarImageUrl: { type: String, default: "" },
  avatarImagePublicId: { type: String, default: "" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["active", "archived", "suspended"], default: "active" }
}, { timestamps: true });

communitySchema.index({ name: "text", description: "text", category: "text" });
module.exports = mongoose.models.Community || mongoose.model("Community", communitySchema);