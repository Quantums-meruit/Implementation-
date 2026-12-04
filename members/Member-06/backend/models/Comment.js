const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  post: { type: mongoose.Schema.Types.ObjectId, ref: "Post", required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  body: { type: String, required: true, trim: true, maxlength: 2000 },
  parentComment: { type: mongoose.Schema.Types.ObjectId, ref: "Comment", default: null },
  status: { type: String, enum: ["published", "hidden", "removed"], default: "published" }
}, { timestamps: true });

commentSchema.index({ post: 1, createdAt: 1 });
module.exports = mongoose.models.Comment || mongoose.model("Comment", commentSchema);