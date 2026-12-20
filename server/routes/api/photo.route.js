import { Router } from "express";
import upload from "../../middlewares/multer.js";
import { protect, authorizeRoles } from "../../middlewares/authMiddleware.js";
import { validateObjectId } from "../../utils/validateRequest.js";
import {
    uploadPhoto,
    getAllPhotos,
    getPhotoById,
    deletePhoto,
} from "../../controllers/photoController.js";

const router = Router();

// Public gallery read routes
router.get("/", getAllPhotos);
router.get("/:id", validateObjectId("id"), getPhotoById);

// Protected admin routes
router.post(
    "/",
    protect,
    authorizeRoles("admin"),
    upload.single("image"),
    uploadPhoto
);

router.delete(
    "/:id",
    validateObjectId("id"),
    protect,
    authorizeRoles("admin"),
    deletePhoto
);

export default router;