const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  community: { type: mongoose.Schema.Types.ObjectId, ref: "Community", default: null },
  body: { type: String, required: true, trim: true, maxlength: 5000 },
  imageUrl: { type: String, default: "" },
  reactions: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, kind: { type: String, enum: ["like", "support", "celebrate"], default: "like" } }],
  visibility: { type: String, enum: ["public", "community"], default: "public" },
  status: { type: String, enum: ["published", "hidden", "removed"], default: "published" }
}, { timestamps: true });

postSchema.index({ createdAt: -1 });
module.exports = mongoose.models.Post || mongoose.model("Post", postSchema);