import { Router } from "express";
import upload from "../../middlewares/multer.js";
import { protect, authorizeRoles } from "../../middlewares/authMiddleware.js";
import { validateObjectId } from "../../utils/validateRequest.js";
import {
    addBlog,
    updateBlog,
    deleteBlog,
    getAllBlogs,
    getFeaturedBlogs,
    getLatestBlogs,
    getBlogById,
    toggleBlogFlags,
    likeBlog,
    addComment,
    deleteComment,
    getComments,
} from "../../controllers/blogController.js";

const router = Router();

// Public feed & read routes
router.get("/", getAllBlogs);
router.get("/featured", getFeaturedBlogs);
router.get("/latest", getLatestBlogs);
router.get("/:id/comments", validateObjectId("id"), getComments);
router.get("/:id", validateObjectId("id"), getBlogById);

// Public visitor interactions
router.post("/:id/like", validateObjectId("id"), likeBlog);
router.post("/:id/comments", validateObjectId("id"), addComment);

// Protected admin routes
router.post(
    "/",
    protect,
    authorizeRoles("admin"),
    upload.single("image"),
    addBlog
);

router.patch(
    "/:id",
    validateObjectId("id"),
    protect,
    authorizeRoles("admin"),
    upload.single("image"),
    updateBlog
);

router.delete(
    "/:id",
    validateObjectId("id"),
    protect,
    authorizeRoles("admin"),
    deleteBlog
);

router.patch(
    "/:id/flags",
    validateObjectId("id"),
    protect,
    authorizeRoles("admin"),
    toggleBlogFlags
);

router.delete(
    "/:id/comments/:commentId",
    validateObjectId("id"),
    validateObjectId("commentId"),
    protect,
    authorizeRoles("admin"),
    deleteComment
);

export default router;