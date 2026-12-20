import jwt from "jsonwebtoken";
import User from "../models/User.js";

const signToken = (userId, role) => {
    return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });
};

// অ্যাডমিন/ইউজার লগইন (প্রথমবার DB ফাঁকা থাকলে .env অ্যাডমিন দিয়ে সিড করবে)
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        let user = await User.findOne({ email: normalizedEmail }).select("+password");

        // DB-তে ইউজার না থাকলে .env-এর Admin Credentials দিয়ে অটো-ক্রিয়েট
        if (!user) {
            const envAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
            const envAdminPassword = process.env.ADMIN_PASSWORD;

            if (
                envAdminEmail &&
                envAdminPassword &&
                normalizedEmail === envAdminEmail &&
                password === envAdminPassword
            ) {
                user = await User.create({
                    name: "Admin",
                    email: envAdminEmail,
                    password: envAdminPassword,
                    role: "admin",
                });
            }
        }

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const token = signToken(user._id, user.role);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to login",
        });
    }
};

// বর্তমান লগইন করা ইউজারের প্রোফাইল তথ্য আনা
export const getMe = async (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            user: req.user,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch profile",
        });
    }
};