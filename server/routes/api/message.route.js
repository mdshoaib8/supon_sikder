import { Router } from "express";
import { protect, authorizeRoles } from "../../middlewares/authMiddleware.js";
import { validateObjectId } from "../../utils/validateRequest.js";
import {
    createMessage,
    getAllMessages,
    markAsRead,
    deleteMessage,
} from "../../controllers/messageController.js";

const router = Router();

// Public visitor contact submission
router.post("/", createMessage);

// Protected admin message management routes
router.get(
    "/",
    protect,
    authorizeRoles("admin"),
    getAllMessages
);

router.patch(
    "/:id/read",
    validateObjectId("id"),
    protect,
    authorizeRoles("admin"),
    markAsRead
);

router.delete(
    "/:id",
    validateObjectId("id"),
    protect,
    authorizeRoles("admin"),
    deleteMessage
);

export default router;