const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  type: { type: String, enum: ["membership", "comment", "reaction", "event", "opportunity", "moderation", "system"], required: true },
  message: { type: String, required: true, trim: true, maxlength: 240 },
  resourceType: { type: String, default: "" },
  resourceId: { type: mongoose.Schema.Types.ObjectId, default: null },
  readAt: { type: Date, default: null }
}, { timestamps: true });

notificationSchema.index({ recipient: 1, readAt: 1, createdAt: -1 });
module.exports = mongoose.models.Notification || mongoose.model("Notification", notificationSchema);