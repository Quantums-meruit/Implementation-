const express = require("express");
const mongoose = require("mongoose");
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const Membership = require("../../../Member-05/backend/models/Membership");
const requireAuth = require("../../../Member-04/backend/middleware/requireAuth");
const createNotification = require("../../../Member-09/backend/services/createNotification");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(30, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const filter = { status: "published", visibility: "public" };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate("author", "name avatarUrl")
        .populate("community", "name slug")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Post.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: { posts, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
      message: "Feed loaded."
    });
  } catch (error) {
    next(error);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
    const communityId = req.body?.communityId || null;

    if (!body || body.length > 5000) {
      return res.status(400).json({ success: false, data: null, message: "A post must contain between 1 and 5,000 characters." });
    }

    let community = null;
    if (communityId) {
      if (!mongoose.isValidObjectId(communityId)) {
        return res.status(400).json({ success: false, data: null, message: "Invalid community identifier." });
      }
      const membership = await Membership.findOne({
        community: communityId,
        user: req.user._id,
        status: "active"
      });
      if (!membership) {
        return res.status(403).json({ success: false, data: null, message: "Join the community before posting there." });
      }
      community = communityId;
    }

    const post = await Post.create({
      author: req.user._id,
      community,
      body,
      visibility: community ? "community" : "public"
    });

    const populatedPost = await Post.findById(post._id)
      .populate("author", "name avatarUrl")
      .populate("community", "name slug");

    res.status(201).json({ success: true, data: { post: populatedPost }, message: "Your post has been published." });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/comments", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, data: null, message: "Invalid post identifier." });
    }
    const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
    if (!body || body.length > 2000) {
      return res.status(400).json({ success: false, data: null, message: "A comment must contain between 1 and 2,000 characters." });
    }

    const post = await Post.findOne({ _id: req.params.id, status: "published" });
    if (!post) {
      return res.status(404).json({ success: false, data: null, message: "Post not found." });
    }

    if (post.community) {
      const membership = await Membership.findOne({ community: post.community, user: req.user._id, status: "active" });
      if (!membership) {
        return res.status(403).json({ success: false, data: null, message: "You must be a community member to comment on this post." });
      }
    }

    const comment = await Comment.create({ post: post._id, author: req.user._id, body });
    const populatedComment = await Comment.findById(comment._id).populate("author", "name avatarUrl");
    await createNotification({ recipient: post.author, actor: req.user._id, type: "comment", message: req.user.name + " commented on your post.", resourceType: "post", resourceId: post._id });
    res.status(201).json({ success: true, data: { comment: populatedComment }, message: "Comment added." });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/reactions", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, data: null, message: "Invalid post identifier." });
    }
    const kind = ["like", "support", "celebrate"].includes(req.body?.kind) ? req.body.kind : "like";
    const post = await Post.findOne({ _id: req.params.id, status: "published" });
    if (!post) {
      return res.status(404).json({ success: false, data: null, message: "Post not found." });
    }

    const existingIndex = post.reactions.findIndex(reaction => reaction.user.toString() === req.user._id.toString());
    if (existingIndex >= 0) {
      if (post.reactions[existingIndex].kind === kind) post.reactions.splice(existingIndex, 1);
      else post.reactions[existingIndex].kind = kind;
    } else {
      post.reactions.push({ user: req.user._id, kind });
    }
    await post.save();
    if (post.reactions.some(reaction => reaction.user.toString() === req.user._id.toString())) {
      await createNotification({ recipient: post.author, actor: req.user._id, type: "reaction", message: req.user.name + " reacted to your post.", resourceType: "post", resourceId: post._id });
    }

    res.json({
      success: true,
      data: { reactionCount: post.reactions.length, reactions: post.reactions, reacted: post.reactions.some(reaction => reaction.user.toString() === req.user._id.toString()) },
      message: "Reaction updated."
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;