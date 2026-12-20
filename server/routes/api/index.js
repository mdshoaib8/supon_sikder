import { Router } from "express";
import authRouter from "./auth.route.js";
import blogRouter from "./blog.route.js";
import videoRouter from "./video.route.js";
import photoRouter from "./photo.route.js";
import messageRouter from "./message.route.js";

const router = Router();

router.get("/health", (req, res) => {
    res.json({ success: true, message: "API router is healthy" });
});

router.use("/auth", authRouter);
router.use("/blogs", blogRouter);
router.use("/videos", videoRouter);
router.use("/photos", photoRouter);
router.use("/messages", messageRouter);

export default router;