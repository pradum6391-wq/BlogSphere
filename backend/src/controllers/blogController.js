
import mongoose from "mongoose";
import Blog from "../models/Blog.js";

// Convert tags into an array
const parseTags = (tags) => {
  if (!tags) return [];

  if (Array.isArray(tags)) {
    return tags.map((tag) => String(tag).trim()).filter(Boolean);
  }

  try {
    const parsed = JSON.parse(tags);

    if (Array.isArray(parsed)) {
      return parsed.map((tag) => String(tag).trim()).filter(Boolean);
    }
  } catch {
    return String(tags)
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
};

// CREATE BLOG
export const createBlog = async (req, res) => {
  try {
    const { title, content, excerpt } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required.",
      });
    }

    const coverImage = req.file
      ? `/uploads/${req.file.filename}`
      : req.body.coverImage || "";

    const blog = await Blog.create({
      title,
      content,
      excerpt: excerpt || content.substring(0, 200),
      coverImage,
      tags: parseTags(req.body.tags),
      author: req.user._id,
    });

    await blog.populate("author", "name email avatar");

    return res.status(201).json({
      success: true,
      message: "Blog created successfully.",
      blog,
    });
  } catch (error) {
    console.error("Create Blog Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to create blog.",
    });
  }
};

// GET ALL BLOGS WITH SEARCH AND PAGINATION
export const getAllBlogs = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;
    const search = req.query.search?.trim();

    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
      ];
    }

    const [blogs, totalBlogs] = await Promise.all([
      Blog.find(filter)
        .populate("author", "name email avatar")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Blog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      totalBlogs,
      currentPage: page,
      totalPages: Math.ceil(totalBlogs / limit),
      blogs,
    });
  } catch (error) {
    console.error("Get Blogs Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch blogs.",
    });
  }
};

// GET SINGLE BLOG
export const getBlogById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID.",
      });
    }

    const blog = await Blog.findById(id)
      .populate("author", "name email avatar")
      .populate("comments.user", "name avatar");

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found.",
      });
    }

    return res.status(200).json({
      success: true,
      blog,
    });
  } catch (error) {
    console.error("Get Blog Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch blog.",
    });
  }
};

// UPDATE BLOG
export const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID.",
      });
    }

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found.",
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this blog.",
      });
    }

    const { title, content, excerpt } = req.body;

    if (title !== undefined) blog.title = title;
    if (content !== undefined) blog.content = content;
    if (excerpt !== undefined) blog.excerpt = excerpt;

    if (req.body.tags !== undefined) {
      blog.tags = parseTags(req.body.tags);
    }

    if (req.file) {
      blog.coverImage = `/uploads/${req.file.filename}`;
    }

    await blog.save();
    await blog.populate("author", "name email avatar");

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully.",
      blog,
    });
  } catch (error) {
    console.error("Update Blog Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update blog.",
    });
  }
};

// DELETE BLOG
export const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID.",
      });
    }

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found.",
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this blog.",
      });
    }

    await blog.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Blog Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to delete blog.",
    });
  }
};

// LIKE / UNLIKE BLOG
export const toggleLike = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID.",
      });
    }

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found.",
      });
    }

    const alreadyLiked = blog.likes.some(
      (likeId) => likeId.toString() === userId.toString()
    );

    if (alreadyLiked) {
      blog.likes.pull(userId);
    } else {
      blog.likes.addToSet(userId);
    }

    await blog.save();

    return res.status(200).json({
      success: true,
      message: alreadyLiked
        ? "Blog unliked successfully."
        : "Blog liked successfully.",
      liked: !alreadyLiked,
      likesCount: blog.likes.length,
    });
  } catch (error) {
    console.error("Toggle Like Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update like.",
    });
  }
};

// ADD COMMENT
export const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID.",
      });
    }

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty.",
      });
    }

    if (text.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 1000 characters.",
      });
    }

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found.",
      });
    }

    blog.comments.push({
      user: req.user._id,
      text: text.trim(),
    });

    await blog.save();
    await blog.populate("comments.user", "name avatar");

    const newComment = blog.comments[blog.comments.length - 1];

    return res.status(201).json({
      success: true,
      message: "Comment added successfully.",
      comment: newComment,
    });
  } catch (error) {
    console.error("Add Comment Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to add comment.",
    });
  }
};

// DELETE COMMENT
export const deleteComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(commentId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog or comment ID.",
      });
    }

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found.",
      });
    }

    const comment = blog.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own comments.",
      });
    }

    comment.deleteOne();
    await blog.save();

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Comment Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to delete comment.",
    });
  }
};


// GET LOGGED-IN USER'S BLOGS
export const getMyBlogs = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = {
      author: req.user._id,
    };

    const [blogs, totalBlogs] = await Promise.all([
      Blog.find(filter)
        .populate("author", "name email avatar")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Blog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      totalBlogs,
      currentPage: page,
      totalPages: Math.ceil(totalBlogs / limit),
      blogs,
    });
  } catch (error) {
    console.error("Get My Blogs Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your blogs.",
    });
  }
};

