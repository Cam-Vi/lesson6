import express from "express";
import mongoose from "mongoose";
import session from "express-session";
import cookieParser from "cookie-parser";
import MongoStore from "connect-mongo";
import authRoutes from "./routes/auth.js";

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());

// MongoDB connection
mongoose
    .connect("mongodb://127.0.0.1:27017/sessionAuth", {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    })
    .then(() => console.log("✅ MongoDB connected"))
    .catch((err) => console.error("❌ MongoDB error:", err));

// Session setup với MongoStore
app.use(
    session({
        secret: "mysecretkey",
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
            mongoUrl: "mongodb://127.0.0.1:27017/sessions",
        }),
        cookie: {
            httpOnly: true,
            maxAge: 1000 * 60 * 60, // 1 giờ
        },
    })
);

// Routes
app.use("/auth", authRoutes);

// Default
app.get("/", (req, res) => {
    res.send("Welcome to Auth API with Session + Cookie + MongoStore");
});

// Start server
app.listen(3000, () => {
    console.log("🚀 Server chạy tại http://localhost:3000");
});