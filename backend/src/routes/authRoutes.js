import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";

const router = Router();

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});

router.post("/register", authRateLimiter, registerUser);
router.post("/login", authRateLimiter, loginUser);
router.get("/me", protect, getCurrentUser);
router.post("/logout", logoutUser);

// Development/test-only routes for verifying role-based authorization middleware.
// Role assignment itself is never exposed publicly over HTTP.
if (process.env.NODE_ENV !== "production") {
  router.get("/dev/admin-only", protect, allowRoles("admin"), (req, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted",
      user: {
        id: req.user._id.toString(),
        email: req.user.email,
        role: req.user.role,
      },
    });
  });

  router.get(
    "/dev/coordinator-only",
    protect,
    allowRoles("admin", "coordinator"),
    (req, res) => {
      res.status(200).json({
        success: true,
        message: "Coordinator/Admin access granted",
        user: {
          id: req.user._id.toString(),
          email: req.user.email,
          role: req.user.role,
        },
      });
    }
  );
}

export default router;
