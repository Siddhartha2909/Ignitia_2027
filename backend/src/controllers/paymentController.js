import crypto from "node:crypto";
import mongoose from "mongoose";
import { z } from "zod";
import { getCatalogItem } from "../config/catalog.js";
import {
  createRazorpayClient,
  getRazorpayCredentials,
} from "../config/razorpay.js";
import { AppError } from "../middleware/errorMiddleware.js";
import Payment from "../models/Payment.js";
import Registration from "../models/Registration.js";
import { formatRegistration } from "./registrationController.js";

const createOrderSchema = z.object({
  registrationId: z
    .string({ required_error: "registrationId is required" })
    .trim()
    .refine((val) => mongoose.isValidObjectId(val), {
      message: "Invalid registrationId format",
    }),
});

const verifyPaymentSchema = z.object({
  registrationId: z
    .string({ required_error: "registrationId is required" })
    .trim()
    .refine((val) => mongoose.isValidObjectId(val), {
      message: "Invalid registrationId format",
    }),
  razorpay_order_id: z
    .string({ required_error: "razorpay_order_id is required" })
    .trim()
    .min(1, "razorpay_order_id is required"),
  razorpay_payment_id: z
    .string({ required_error: "razorpay_payment_id is required" })
    .trim()
    .min(1, "razorpay_payment_id is required"),
  razorpay_signature: z
    .string({ required_error: "razorpay_signature is required" })
    .trim()
    .min(1, "razorpay_signature is required"),
});

const failureSchema = z.object({
  registrationId: z
    .string({ required_error: "registrationId is required" })
    .trim()
    .refine((val) => mongoose.isValidObjectId(val), {
      message: "Invalid registrationId format",
    }),
  razorpay_order_id: z.string().trim().optional(),
  reason: z.string().trim().max(300).optional(),
  code: z.string().trim().max(100).optional(),
  description: z.string().trim().max(300).optional(),
});

function timingSafeHexEqual(expectedHex, receivedHex) {
  if (
    typeof expectedHex !== "string" ||
    typeof receivedHex !== "string" ||
    !/^[0-9a-f]+$/i.test(receivedHex)
  ) {
    return false;
  }

  const expectedBuf = Buffer.from(expectedHex.toLowerCase(), "hex");
  const receivedBuf = Buffer.from(receivedHex.toLowerCase(), "hex");

  if (expectedBuf.length === 0 || expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

/**
 * POST /api/payment/create-order
 * Creates a Razorpay TEST MODE order using the authoritative server-side fee.
 */
export async function createPaymentOrder(req, res, next) {
  try {
    const { registrationId } = createOrderSchema.parse(req.body);

    const registration = await Registration.findById(registrationId);
    if (!registration) {
      return next(new AppError("Registration not found.", 404));
    }

    if (registration.user.toString() !== req.user._id.toString()) {
      return next(
        new AppError("Access denied. You do not own this registration.", 403)
      );
    }

    if (registration.paymentStatus === "SUCCESS") {
      return next(
        new AppError("This registration is already paid and confirmed.", 409)
      );
    }

    // Re-derive amount from authoritative server catalog — never trust client amounts.
    const catalogItem = getCatalogItem(registration.itemId);
    if (!catalogItem) {
      return next(
        new AppError("Registration item is no longer available in catalog.", 400)
      );
    }

    const authoritativeAmount = catalogItem.totalPayable;
    const authoritativeAmountPaise = Math.round(authoritativeAmount * 100);

    const { keyId } = getRazorpayCredentials();
    const razorpayClient =
      req.app.locals.razorpayClient || createRazorpayClient();

    const order = await razorpayClient.orders.create({
      amount: authoritativeAmountPaise,
      currency: "INR",
      receipt: registration.registrationCode,
      notes: {
        registrationId: registration._id.toString(),
        registrationCode: registration.registrationCode,
        category: registration.registrationCategory,
        mode: "TEST_DEMO",
      },
    });

    registration.amount = authoritativeAmount;
    registration.amountPaise = authoritativeAmountPaise;
    registration.razorpayOrderId = order.id;
    registration.paymentStatus = "PENDING";
    registration.failureReason = undefined;
    await registration.save();

    await Payment.create({
      registration: registration._id,
      user: req.user._id,
      razorpayOrderId: order.id,
      amount: authoritativeAmount,
      amountPaise: authoritativeAmountPaise,
      currency: "INR",
      status: "PENDING",
      mode: "TEST",
    });

    res.status(201).json({
      success: true,
      message: "Razorpay TEST MODE order created.",
      keyId,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
      },
      registration: formatRegistration(registration),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/payment/verify
 * Verifies Razorpay HMAC SHA256 payment signature on the backend and prevents
 * duplicate verification or tampering.
 */
export async function verifyPayment(req, res, next) {
  try {
    const {
      registrationId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = verifyPaymentSchema.parse(req.body);

    const registration = await Registration.findById(registrationId);
    if (!registration) {
      return next(new AppError("Registration not found.", 404));
    }

    if (registration.user.toString() !== req.user._id.toString()) {
      return next(
        new AppError("Access denied. You do not own this registration.", 403)
      );
    }

    if (registration.paymentStatus === "SUCCESS") {
      return next(
        new AppError(
          "Duplicate verification rejected. Registration is already confirmed.",
          409
        )
      );
    }

    const existingVerifiedPayment = await Payment.findOne({
      razorpayPaymentId: razorpay_payment_id,
      status: "SUCCESS",
    });
    if (existingVerifiedPayment) {
      return next(
        new AppError(
          "Duplicate payment verification rejected. This payment ID was already verified.",
          409
        )
      );
    }

    const paymentRecord = await Payment.findOne({
      registration: registration._id,
      razorpayOrderId: razorpay_order_id,
    });
    if (!paymentRecord || registration.razorpayOrderId !== razorpay_order_id) {
      return next(
        new AppError(
          "Order ID does not match the active registration order.",
          400
        )
      );
    }

    const { keySecret } = getRazorpayCredentials();
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const isSignatureValid = timingSafeHexEqual(
      expectedSignature,
      razorpay_signature
    );

    if (!isSignatureValid) {
      paymentRecord.status = "FAILED";
      paymentRecord.signatureVerified = false;
      paymentRecord.failureCode = "INVALID_SIGNATURE";
      paymentRecord.failureDescription =
        "HMAC SHA256 payment signature verification failed.";
      await paymentRecord.save();

      registration.paymentStatus = "FAILED";
      registration.failureReason = "Invalid payment signature.";
      await registration.save();

      return res.status(400).json({
        success: false,
        status: "FAILED",
        message: "Payment verification failed due to an invalid signature.",
        registration: formatRegistration(registration),
      });
    }

    const verifiedAt = new Date();

    const updatedRegistration = await Registration.findOneAndUpdate(
      {
        _id: registration._id,
        paymentStatus: { $ne: "SUCCESS" },
      },
      {
        $set: {
          paymentStatus: "SUCCESS",
          razorpayPaymentId: razorpay_payment_id,
          verifiedAt,
        },
        $unset: {
          failureReason: 1,
        },
      },
      { new: true }
    );

    if (!updatedRegistration) {
      return next(
        new AppError(
          "Duplicate verification rejected. Registration is already confirmed.",
          409
        )
      );
    }

    paymentRecord.status = "SUCCESS";
    paymentRecord.razorpayPaymentId = razorpay_payment_id;
    paymentRecord.signatureVerified = true;
    paymentRecord.verifiedAt = verifiedAt;
    paymentRecord.failureCode = undefined;
    paymentRecord.failureDescription = undefined;
    await paymentRecord.save();

    res.status(200).json({
      success: true,
      status: "SUCCESS",
      message: "Congratulations! Your IGNITIA registration is confirmed.",
      registration: formatRegistration(updatedRegistration),
      payment: {
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        amount: paymentRecord.amount,
        currency: paymentRecord.currency,
        status: paymentRecord.status,
        mode: paymentRecord.mode,
        verifiedAt: paymentRecord.verifiedAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/payment/failure
 * Records failed or user-cancelled Razorpay Checkout attempts.
 */
export async function recordPaymentFailure(req, res, next) {
  try {
    const data = failureSchema.parse(req.body);

    const registration = await Registration.findById(data.registrationId);
    if (!registration) {
      return next(new AppError("Registration not found.", 404));
    }

    if (registration.user.toString() !== req.user._id.toString()) {
      return next(
        new AppError("Access denied. You do not own this registration.", 403)
      );
    }

    if (registration.paymentStatus === "SUCCESS") {
      return next(
        new AppError("Confirmed registrations cannot be marked as failed.", 409)
      );
    }

    const reason =
      data.description ||
      data.reason ||
      "Payment failed or was cancelled during checkout.";

    registration.paymentStatus = "FAILED";
    registration.failureReason = reason;
    await registration.save();

    const orderIdToUpdate = data.razorpay_order_id || registration.razorpayOrderId;
    if (orderIdToUpdate) {
      await Payment.findOneAndUpdate(
        {
          registration: registration._id,
          razorpayOrderId: orderIdToUpdate,
          status: { $ne: "SUCCESS" },
        },
        {
          $set: {
            status: "FAILED",
            failureCode: data.code || "CHECKOUT_FAILED",
            failureDescription: reason,
          },
        }
      );
    }

    res.status(200).json({
      success: true,
      status: "FAILED",
      message: reason,
      registration: formatRegistration(registration),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/payment/webhook
 * Verifies Razorpay webhook signature using RAZORPAY_WEBHOOK_SECRET and
 * idempotently reconciles payment status.
 */
export async function handleRazorpayWebhook(req, res, next) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      return next(
        new AppError("Razorpay webhook secret is not configured.", 503)
      );
    }

    const signature = req.headers["x-razorpay-signature"];
    if (typeof signature !== "string" || !signature) {
      return next(new AppError("Missing Razorpay webhook signature.", 400));
    }

    const rawBody = Buffer.isBuffer(req.body)
      ? req.body
      : Buffer.from(JSON.stringify(req.body || {}));

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    if (!timingSafeHexEqual(expectedSignature, signature)) {
      return next(new AppError("Invalid Razorpay webhook signature.", 400));
    }

    const event = JSON.parse(rawBody.toString("utf8"));
    const paymentEntity = event?.payload?.payment?.entity;

    if (event?.event === "payment.captured" && paymentEntity?.order_id) {
      const paymentRecord = await Payment.findOne({
        razorpayOrderId: paymentEntity.order_id,
      });

      if (paymentRecord && paymentRecord.status !== "SUCCESS") {
        const verifiedAt = new Date();
        paymentRecord.status = "SUCCESS";
        paymentRecord.razorpayPaymentId = paymentEntity.id;
        paymentRecord.signatureVerified = true;
        paymentRecord.verifiedAt = verifiedAt;
        await paymentRecord.save();

        await Registration.findOneAndUpdate(
          {
            _id: paymentRecord.registration,
            paymentStatus: { $ne: "SUCCESS" },
          },
          {
            $set: {
              paymentStatus: "SUCCESS",
              razorpayPaymentId: paymentEntity.id,
              verifiedAt,
            },
            $unset: { failureReason: 1 },
          }
        );
      }
    } else if (event?.event === "payment.failed" && paymentEntity?.order_id) {
      const paymentRecord = await Payment.findOne({
        razorpayOrderId: paymentEntity.order_id,
      });

      if (paymentRecord && paymentRecord.status !== "SUCCESS") {
        const reason =
          paymentEntity.error_description || "Razorpay payment failed.";
        paymentRecord.status = "FAILED";
        paymentRecord.failureCode = paymentEntity.error_code || "PAYMENT_FAILED";
        paymentRecord.failureDescription = reason;
        await paymentRecord.save();

        await Registration.findOneAndUpdate(
          {
            _id: paymentRecord.registration,
            paymentStatus: { $ne: "SUCCESS" },
          },
          {
            $set: {
              paymentStatus: "FAILED",
              failureReason: reason,
            },
          }
        );
      }
    }

    res.status(200).json({ success: true, received: true });
  } catch (error) {
    next(error);
  }
}
