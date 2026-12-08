import crypto from "node:crypto";
import mongoose from "mongoose";
import { z } from "zod";
import { getCatalogItem, REGISTRATION_CATALOG } from "../config/catalog.js";
import { AppError } from "../middleware/errorMiddleware.js";
import Registration from "../models/Registration.js";

const teamMemberSchema = z.object({
  name: z
    .string({ required_error: "Team member name is required" })
    .trim()
    .min(2, "Team member name must be at least 2 characters")
    .max(100, "Team member name cannot exceed 100 characters"),
  email: z
    .string({ required_error: "Team member email is required" })
    .trim()
    .toLowerCase()
    .email("Team member email must be valid"),
});

const createRegistrationSchema = z.object({
  itemId: z.string().trim().optional(),
  registrationCategory: z.string().trim().optional(),
  registrationType: z.enum(["FESTIVAL_PASS", "SINGLE_EVENT"]).optional(),
  participant: z.object({
    fullName: z
      .string({ required_error: "Participant name is required" })
      .trim()
      .min(2, "Participant name must be at least 2 characters")
      .max(100, "Participant name cannot exceed 100 characters"),
    email: z
      .string({ required_error: "Email is required" })
      .trim()
      .toLowerCase()
      .email("Please provide a valid email address"),
    phone: z
      .string({ required_error: "Phone number is required" })
      .trim()
      .regex(/^\+?[0-9\s-]{10,15}$/, "Please provide a valid 10 to 15 digit phone number"),
    college: z
      .string({ required_error: "College name is required" })
      .trim()
      .min(2, "College name must be at least 2 characters")
      .max(150, "College name cannot exceed 150 characters"),
  }),
  team: z
    .object({
      teamName: z.string().trim().min(2).max(100),
      totalMembers: z.number().int().min(1).max(30),
      additionalMembers: z.array(teamMemberSchema).optional().default([]),
    })
    .optional(),
});

function normalizePayload(rawBody) {
  if (rawBody && typeof rawBody === "object" && !rawBody.participant) {
    return {
      itemId: rawBody.itemId,
      registrationCategory: rawBody.registrationCategory,
      registrationType: rawBody.registrationType,
      participant: {
        fullName: rawBody.fullName ?? rawBody.name ?? rawBody.participantName,
        email: rawBody.email,
        phone: rawBody.phone,
        college: rawBody.college,
      },
      team: rawBody.team,
    };
  }
  return rawBody;
}

function resolveCatalogItem({ itemId, registrationCategory, registrationType }) {
  if (itemId) {
    const item = getCatalogItem(itemId);
    if (item) return item;
  }

  if (registrationCategory) {
    const normalized = registrationCategory.trim().toLowerCase();
    const match = Object.values(REGISTRATION_CATALOG).find(
      (entry) =>
        entry.registrationCategory.toLowerCase() === normalized ||
        entry.itemName.toLowerCase() === normalized ||
        entry.itemId.toLowerCase() === normalized
    );
    if (match) return match;
  }

  if (registrationType === "FESTIVAL_PASS") {
    return REGISTRATION_CATALOG["ignitia-full-festival-pass"];
  }

  return null;
}

function generateRegistrationCode() {
  const randomSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `IGN-2027-${randomSuffix}`;
}

export function formatRegistration(reg) {
  return {
    id: reg._id.toString(),
    registrationCode: reg.registrationCode,
    registrationType: reg.registrationType,
    itemId: reg.itemId,
    itemName: reg.itemName,
    registrationCategory: reg.registrationCategory,
    participant: reg.participant,
    ...(reg.team?.teamName ? { team: reg.team } : {}),
    currency: reg.currency,
    registrationFee: reg.registrationFee,
    additionalCharge: reg.additionalCharge,
    amount: reg.amount,
    amountPaise: reg.amountPaise,
    paymentStatus: reg.paymentStatus,
    ...(reg.razorpayOrderId ? { razorpayOrderId: reg.razorpayOrderId } : {}),
    ...(reg.razorpayPaymentId
      ? { razorpayPaymentId: reg.razorpayPaymentId }
      : {}),
    ...(reg.verifiedAt ? { verifiedAt: reg.verifiedAt } : {}),
    ...(reg.failureReason ? { failureReason: reg.failureReason } : {}),
    isDemo: reg.isDemo,
    createdAt: reg.createdAt,
    updatedAt: reg.updatedAt,
  };
}

/**
 * POST /api/registration
 * Creates a demo registration record in MongoDB with PENDING status.
 * Authoritative fee is calculated exclusively on the backend from catalog.js.
 */
export async function createRegistration(req, res, next) {
  try {
    const normalizedInput = normalizePayload(req.body);
    const data = createRegistrationSchema.parse(normalizedInput);

    const catalogItem = resolveCatalogItem(data);
    if (!catalogItem) {
      return next(
        new AppError(
          "Invalid registration category or event selection.",
          400
        )
      );
    }

    let validatedTeam;
    if (catalogItem.participationMode === "TEAM") {
      if (!data.team) {
        return next(
          new AppError(
            `Team details are required for ${catalogItem.itemName}.`,
            400
          )
        );
      }
      if (
        data.team.totalMembers < catalogItem.minTeamSize ||
        data.team.totalMembers > catalogItem.maxTeamSize
      ) {
        return next(
          new AppError(
            `Team size for ${catalogItem.itemName} must be between ${catalogItem.minTeamSize} and ${catalogItem.maxTeamSize} members.`,
            400
          )
        );
      }
      if (data.team.additionalMembers.length !== data.team.totalMembers - 1) {
        return next(
          new AppError(
            `Please provide details for all ${data.team.totalMembers - 1} additional team member(s).`,
            400
          )
        );
      }
      validatedTeam = data.team;
    } else if (catalogItem.participationMode === "BOTH" && data.team) {
      if (
        data.team.totalMembers < catalogItem.minTeamSize ||
        data.team.totalMembers > catalogItem.maxTeamSize
      ) {
        return next(
          new AppError(
            `Team size for ${catalogItem.itemName} must be between ${catalogItem.minTeamSize} and ${catalogItem.maxTeamSize} members.`,
            400
          )
        );
      }
      if (data.team.additionalMembers.length !== data.team.totalMembers - 1) {
        return next(
          new AppError(
            `Please provide details for all ${data.team.totalMembers - 1} additional team member(s).`,
            400
          )
        );
      }
      validatedTeam = data.team;
    }

    // Server-side fee calculation — never trust any frontend-submitted amount.
    const amount = catalogItem.totalPayable;
    const amountPaise = Math.round(amount * 100);

    const registration = await Registration.create({
      user: req.user._id,
      registrationCode: generateRegistrationCode(),
      registrationType: catalogItem.registrationType,
      itemId: catalogItem.itemId,
      itemName: catalogItem.itemName,
      registrationCategory: catalogItem.registrationCategory,
      participant: data.participant,
      ...(validatedTeam ? { team: validatedTeam } : {}),
      currency: catalogItem.currency,
      registrationFee: catalogItem.registrationFee,
      additionalCharge: catalogItem.additionalCharge,
      amount,
      amountPaise,
      paymentStatus: "PENDING",
      isDemo: true,
    });

    res.status(201).json({
      success: true,
      message: "Demo registration created with PENDING status.",
      registration: formatRegistration(registration),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/registration/my
 * Lists registrations belonging to the authenticated user.
 */
export async function getMyRegistrations(req, res, next) {
  try {
    const registrations = await Registration.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      registrations: registrations.map(formatRegistration),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/registration/:id
 * Retrieves a single registration if owned by the authenticated user (or admin).
 */
export async function getRegistrationById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError("Invalid registration ID format.", 400));
    }

    const registration = await Registration.findById(id);
    if (!registration) {
      return next(new AppError("Registration not found.", 404));
    }

    const isOwner = registration.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return next(
        new AppError("Access denied. You do not own this registration.", 403)
      );
    }

    res.status(200).json({
      success: true,
      registration: formatRegistration(registration),
    });
  } catch (error) {
    next(error);
  }
}
