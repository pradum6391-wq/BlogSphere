
import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const generateAccessToken = (user) => {
    return jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );
};

const generateRefreshToken = (user) => {
    return jwt.sign(
        { id: user._id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );
};

const hashToken = (token) => {
    return crypto.createHash("sha256").update(token).digest("hex");
};

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/api/auth"
};

const sendAuthResponse = (res, user, statusCode = 200) => {
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshTokenHash = hashToken(refreshToken);

    return user.save().then(() => {
        res.cookie("refreshToken", refreshToken, cookieOptions);

        return res.status(statusCode).json({
            success: true,
            message: "Authentication successful",
            accessToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                bio: user.bio,
                avatar: user.avatar
            }
        });
    });
};

// REGISTER
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const user = await User.create({
            name,
            email,
            password
        });

        return await sendAuthResponse(res, user, 201);

    } catch (error) {
        console.error("Register Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};

// LOGIN
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        return await sendAuthResponse(res, user);

    } catch (error) {
        console.error("Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};

// REFRESH ACCESS TOKEN
export const refreshAccessToken = async (req, res) => {
    try {
        const token = req.cookies.refreshToken;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Refresh token missing"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_REFRESH_SECRET
        );

        const user = await User.findById(decoded.id)
            .select("+refreshTokenHash");

        if (
            !user ||
            !user.refreshTokenHash ||
            user.refreshTokenHash !== hashToken(token)
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid refresh token"
            });
        }

        return await sendAuthResponse(res, user);

    } catch (error) {
        res.clearCookie("refreshToken", {
            ...cookieOptions,
            maxAge: undefined
        });

        return res.status(401).json({
            success: false,
            message: "Session expired. Please login again."
        });
    }
};

// CURRENT USER
export const getMe = async (req, res) => {
    return res.status(200).json({
        success: true,
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            bio: req.user.bio,
            avatar: req.user.avatar
        }
    });
};

// LOGOUT
export const logout = async (req, res) => {
    try {
        if (req.user) {
            req.user.refreshTokenHash = null;
            await req.user.save();
        }

        res.clearCookie("refreshToken", {
            ...cookieOptions,
            maxAge: undefined
        });

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Logout failed"
        });
    }
};


// UPDATE USER PROFILE WITH AVATAR UPLOAD
export const updateProfile = async (req, res) => {
    try {
        const { name, bio, avatar } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Name cannot be empty"
                });
            }

            user.name = name.trim();
        }

        if (bio !== undefined) {
            user.bio = bio.trim();
        }

        // Device se uploaded profile image
        if (req.file) {
            user.avatar = `/uploads/${req.file.filename}`;
        }
        // Avatar URL update
        else if (avatar !== undefined) {
            user.avatar = avatar.trim();
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                bio: user.bio,
                avatar: user.avatar
            }
        });

    } catch (error) {
        console.error("Update Profile Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Profile update failed"
        });
    }
};