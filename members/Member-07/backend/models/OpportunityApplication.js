const mongoose = require("mongoose");

const opportunityApplicationSchema = new mongoose.Schema({
  opportunity: { type: mongoose.Schema.Types.ObjectId, ref: "Opportunity", required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  message: { type: String, trim: true, maxlength: 2000, default: "" },
  status: { type: String, enum: ["submitted", "reviewing", "accepted", "declined", "withdrawn"], default: "submitted" }
}, { timestamps: true });

opportunityApplicationSchema.index({ opportunity: 1, applicant: 1 }, { unique: true });
module.exports = mongoose.models.OpportunityApplication || mongoose.model("OpportunityApplication", opportunityApplicationSchema);