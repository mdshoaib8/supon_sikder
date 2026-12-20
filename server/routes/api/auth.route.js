import { Router } from "express";
import { login, getMe } from "../../controllers/authController.js";
import { protect } from "../../middlewares/authMiddleware.js";

const router = Router();

// Admin/User login (returns stateless JWT)
router.post("/login", login);

// Get current authenticated user profile
router.get("/me", protect, getMe);

export default router;