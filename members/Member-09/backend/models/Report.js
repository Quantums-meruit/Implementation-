const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  targetType: { type: String, enum: ["user", "community", "post", "comment", "event", "business", "opportunity"], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
  reason: { type: String, enum: ["spam", "harassment", "misinformation", "inappropriate", "fraud", "other"], required: true },
  details: { type: String, trim: true, maxlength: 1200, default: "" },
  status: { type: String, enum: ["open", "reviewing", "resolved", "dismissed"], default: "open" },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewNote: { type: String, trim: true, maxlength: 1200, default: "" },
  moderationAction: { type: String, enum: ["", "suspend", "hide", "cancel", "reject", "close"], default: "" },
  reviewedAt: { type: Date, default: null }
}, { timestamps: true });

reportSchema.index({ status: 1, createdAt: -1 });
module.exports = mongoose.models.Report || mongoose.model("Report", reportSchema);