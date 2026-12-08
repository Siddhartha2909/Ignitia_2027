import mongoose from "mongoose";

export const PAYMENT_STATUSES = ["PENDING", "SUCCESS", "FAILED"];

const teamMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
  },
  { _id: false }
);

const registrationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    registrationCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    registrationType: {
      type: String,
      enum: ["FESTIVAL_PASS", "SINGLE_EVENT"],
      required: true,
    },
    itemId: {
      type: String,
      required: true,
      trim: true,
    },
    itemName: {
      type: String,
      required: true,
      trim: true,
    },
    registrationCategory: {
      type: String,
      required: true,
      trim: true,
    },
    participant: {
      fullName: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100,
      },
      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
      },
      phone: {
        type: String,
        required: true,
        trim: true,
        maxlength: 20,
      },
      college: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 150,
      },
    },
    team: {
      teamName: {
        type: String,
        trim: true,
        maxlength: 100,
      },
      totalMembers: {
        type: Number,
        min: 1,
      },
      additionalMembers: {
        type: [teamMemberSchema],
        default: undefined,
      },
    },
    currency: {
      type: String,
      default: "INR",
      enum: ["INR"],
    },
    registrationFee: {
      type: Number,
      required: true,
      min: 0,
    },
    additionalCharge: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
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
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "PENDING",
      index: true,
    },
    razorpayOrderId: {
      type: String,
      trim: true,
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
    },
    verifiedAt: {
      type: Date,
    },
    failureReason: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    isDemo: {
      type: Boolean,
      default: true,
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

registrationSchema.index({ user: 1, createdAt: -1 });

const Registration = mongoose.model("Registration", registrationSchema);

export default Registration;
