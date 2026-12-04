const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  avatarUrl: { type: String, default: "" },
  avatarPublicId: { type: String, default: "" },
  coverImageUrl: { type: String, default: "" },
  coverImagePublicId: { type: String, default: "" },
  bio: { type: String, trim: true, maxlength: 500, default: "" },
  location: { type: String, trim: true, maxlength: 120, default: "" },
  role: { type: String, enum: ["member", "moderator", "admin"], default: "member" },
  status: { type: String, enum: ["active", "suspended"], default: "active" }
}, { timestamps: true });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);