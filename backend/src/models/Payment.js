import mongoose from "mongoose";
import { PAYMENT_STATUSES } from "./Registration.js";

/**
 * Payment transaction audit record for Razorpay TEST MODE.
 * Never stores card numbers, CVV, bank credentials, or sensitive instrument data.
 */
const paymentSchema = new mongoose.Schema(
  {
    registration: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Registration",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    razorpayPaymentId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    amountPaise: {
      type: Number,
      required: true,
      min: 100,
    },
    currency: {
      type: String,
      default: "INR",
      enum: ["INR"],
    },
    status: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "PENDING",
      index: true,
    },
    mode: {
      type: String,
      enum: ["TEST"],
      default: "TEST",
    },
    signatureVerified: {
      type: Boolean,
      default: false,
    },
    failureCode: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    failureDescription: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    verifiedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
