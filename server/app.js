import express from "express";
import cors from "cors";
import apiRouter from "./routes/api/index.js";
import { notFound, errorHandler } from "./middlewares/errorMiddleware.js";

const app = express();

// Global Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Route
app.get("/", (req, res) => {
    res.json({ success: true, message: "Server is running!" });
});

// Centralized API Routes
app.use("/api", apiRouter);

// 404 Fallback & Global Error Handlers
app.use(notFound);
app.use(errorHandler);

export default app;