import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  createRegistration,
  getMyRegistrations,
  getRegistrationById,
} from "../controllers/registrationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration requests. Please try again later.",
  },
});

router.post("/", registrationLimiter, protect, createRegistration);
router.get("/my", protect, getMyRegistrations);
router.get("/:id", protect, getRegistrationById);

export default router;
