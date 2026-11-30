
import express from "express";

import {
  register,
  login,
  refreshAccessToken,
  getMe,
  logout,
  updateProfile,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshAccessToken);

router.get("/me", protect, getMe);

// Profile update with optional avatar image
router.put(
  "/profile",
  protect,
  upload.single("avatar"),
  updateProfile
);

router.post("/logout", protect, logout);

export default router;
