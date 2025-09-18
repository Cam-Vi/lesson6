import express from "express";
import User from "../models/User.js";

const router = express.Router();

// Đăng ký
router.post("/register", async(req, res) => {
    try {
        const { username, password } = req.body;
        const existUser = await User.findOne({ username });
        if (existUser) {
            return res.status(400).json({ error: "User already exists" });
        }
        const user = new User({ username, password });
        await user.save();
        res.json({ message: "Register successful!" });
    } catch (err) {
        res.status(500).json({ error: "Register failed" });
    }
});

// Đăng nhập
router.post("/login", async(req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(400).json({ error: "Invalid username or password" });
        }

        req.session.userId = user._id;

        // Gửi cookie kèm session id
        res.cookie("sid", req.sessionID, {
            httpOnly: true,
            secure: false, // đổi thành true khi dùng HTTPS
            maxAge: 1000 * 60 * 60, // 1 giờ
        });

        res.json({ message: "Login successful!" });
    } catch (err) {
        res.status(500).json({ error: "Login failed" });
    }
});

// Profile
router.get("/profile", async(req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: "Unauthorized" });
    }
    const user = await User.findById(req.session.userId).select("-password");
    res.json(user);
});

// Đăng xuất
router.post("/logout", (req, res) => {
    if (!req.session.userId) {
        return res.status(400).json({ error: "Not logged in" });
    }

    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: "Logout failed" });
        }
        res.clearCookie("sid"); // xoá cookie
        return res.json({ message: "Logged out successfully" });
    });
});
export default router;