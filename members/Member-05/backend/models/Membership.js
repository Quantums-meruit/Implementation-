const mongoose = require("mongoose");

const membershipSchema = new mongoose.Schema({
  community: { type: mongoose.Schema.Types.ObjectId, ref: "Community", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  role: { type: String, enum: ["member", "moderator", "owner"], default: "member" },
  status: { type: String, enum: ["pending", "active", "rejected"], default: "active" },
  joinedAt: { type: Date, default: Date.now }
}, { timestamps: true });

membershipSchema.index({ community: 1, user: 1 }, { unique: true });
module.exports = mongoose.models.Membership || mongoose.model("Membership", membershipSchema);