const mongoose = require("mongoose");

const opportunitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, required: true, trim: true, maxlength: 4000 },
  organization: { type: String, required: true, trim: true, maxlength: 140 },
  category: { type: String, enum: ["job", "internship", "scholarship", "volunteering", "grant", "other"], default: "other" },
  location: { type: String, trim: true, maxlength: 140, default: "Remote" },
  applicationUrl: { type: String, trim: true, maxlength: 500, default: "" },
  deadline: { type: Date, default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["open", "closed", "draft"], default: "open" }
}, { timestamps: true });

opportunitySchema.index({ category: 1, status: 1, deadline: 1 });
module.exports = mongoose.models.Opportunity || mongoose.model("Opportunity", opportunitySchema);