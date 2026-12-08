import Razorpay from "razorpay";
import { AppError } from "../middleware/errorMiddleware.js";

/**
 * Validates and returns Razorpay TEST MODE credentials.
 * Explicitly rejects LIVE MODE keys (rzp_live_*) to guarantee academic demo safety.
 */
export function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (!keyId || !keySecret) {
    throw new AppError(
      "Razorpay TEST MODE credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured on the server.",
      503
    );
  }

  if (keyId.startsWith("rzp_live_") || !keyId.startsWith("rzp_test_")) {
    throw new AppError(
      "LIVE MODE Razorpay keys are strictly disabled. Configure a TEST MODE key (rzp_test_...).",
      500
    );
  }

  return { keyId, keySecret };
}

/**
 * Creates a configured Razorpay SDK instance in TEST MODE.
 */
export function createRazorpayClient() {
  const { keyId, keySecret } = getRazorpayCredentials();
  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}
