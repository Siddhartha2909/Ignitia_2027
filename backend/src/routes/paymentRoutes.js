import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  createPaymentOrder,
  recordPaymentFailure,
  verifyPayment,
} from "../controllers/paymentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many payment requests. Please try again later.",
  },
});

router.post("/create-order", paymentLimiter, protect, createPaymentOrder);
router.post("/verify", paymentLimiter, protect, verifyPayment);
router.post("/failure", paymentLimiter, protect, recordPaymentFailure);

export default router;
