const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, required: true, trim: true, maxlength: 4000 },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  community: { type: mongoose.Schema.Types.ObjectId, ref: "Community", default: null },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  venue: { type: String, trim: true, maxlength: 180, default: "Online" },
  coverImageUrl: { type: String, default: "" },
  coverImagePublicId: { type: String, default: "" },
  capacity: { type: Number, min: 1, default: null },
  registeredCount: { type: Number, min: 0, default: 0 },
  status: { type: String, enum: ["published", "cancelled", "completed"], default: "published" }
}, { timestamps: true });

eventSchema.index({ startsAt: 1, status: 1 });
module.exports = mongoose.models.Event || mongoose.model("Event", eventSchema);