import { Router } from "express";
import { protect, authorizeRoles } from "../../middlewares/authMiddleware.js";
import { validateObjectId } from "../../utils/validateRequest.js";
import {
    addVideo,
    getAllVideos,
    getVideoById,
    deleteVideo,
} from "../../controllers/videoController.js";

const router = Router();

// Public video read routes
router.get("/", getAllVideos);
router.get("/:id", validateObjectId("id"), getVideoById);

// Protected admin routes
router.post(
    "/",
    protect,
    authorizeRoles("admin"),
    addVideo
);

router.delete(
    "/:id",
    validateObjectId("id"),
    protect,
    authorizeRoles("admin"),
    deleteVideo
);

export default router;