
import express from "express";

import {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
  toggleLike,
  addComment,
  deleteComment,
  getMyBlogs,
} from "../controllers/blogController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getAllBlogs);
router.get("/my-blogs", protect, getMyBlogs);
router.get("/:id", getBlogById);

router.post("/", protect, upload.single("coverImage"), createBlog);

router.put("/:id", protect, upload.single("coverImage"), updateBlog);
router.patch("/:id", protect, upload.single("coverImage"), updateBlog);

router.post("/:id/like", protect, toggleLike);

router.post("/:id/comments", protect, addComment);

router.delete("/:id/comments/:commentId", protect, deleteComment);

router.delete("/:id", protect, deleteBlog);

export default router;
