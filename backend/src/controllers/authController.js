import { z } from "zod";
import User from "../models/User.js";
import { AppError } from "../middleware/errorMiddleware.js";
import {
  AUTH_COOKIE_NAME,
  generateToken,
  getClearCookieOptions,
  getCookieOptions,
} from "../utils/generateToken.js";

const registerSchema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters long")
    .max(100, "Name cannot exceed 100 characters"),
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address"),
  password: z
    .string({ required_error: "Password is required" })
    .min(8, "Password must be at least 8 characters long")
    .max(128, "Password cannot exceed 128 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(
      /[^A-Za-z0-9]/,
      "Password must contain at least one special character"
    ),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{10,15}$/, "Please provide a valid phone number")
    .optional()
    .or(z.literal("")),
  college: z
    .string()
    .trim()
    .max(150, "College name cannot exceed 150 characters")
    .optional()
    .or(z.literal("")),
});

const loginSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address"),
  password: z
    .string({ required_error: "Password is required" })
    .min(1, "Password is required"),
});

function formatUserProfile(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    ...(user.phone ? { phone: user.phone } : {}),
    ...(user.college ? { college: user.college } : {}),
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

/**
 * POST /api/auth/register
 * Registers a new participant account. Public requests can never assign roles.
 */
export async function registerUser(req, res, next) {
  try {
    const validatedData = registerSchema.parse(req.body);

    const existingUser = await User.findOne({ email: validatedData.email });
    if (existingUser) {
      return next(
        new AppError("An account with this email already exists", 409)
      );
    }

    // Explicitly pick allowed fields and enforce "participant" regardless of payload.
    const userPayload = {
      name: validatedData.name,
      email: validatedData.email,
      password: validatedData.password,
      role: "participant",
    };

    if (validatedData.phone) {
      userPayload.phone = validatedData.phone;
    }
    if (validatedData.college) {
      userPayload.college = validatedData.college;
    }

    const user = await User.create(userPayload);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: formatUserProfile(user),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/login
 * Authenticates user credentials and sets an HttpOnly JWT cookie.
 */
export async function loginUser(req, res, next) {
  try {
    const validatedData = loginSchema.parse(req.body);

    const user = await User.findOne({ email: validatedData.email }).select(
      "+password"
    );
    if (!user) {
      return next(new AppError("Invalid email or password", 401));
    }

    const isPasswordValid = await user.comparePassword(validatedData.password);
    if (!isPasswordValid) {
      return next(new AppError("Invalid email or password", 401));
    }

    if (!user.isActive) {
      return next(
        new AppError(
          "Account is deactivated. Please contact an administrator.",
          403
        )
      );
    }

    const token = generateToken(user._id);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: formatUserProfile(user),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns the authenticated user's safe profile from the database.
 */
export async function getCurrentUser(req, res) {
  res.status(200).json({
    success: true,
    user: formatUserProfile(req.user),
  });
}

/**
 * POST /api/auth/logout
 * Clears the authentication cookie in the browser.
 * Note: Clearing the cookie logs the user out on this browser session, while
 * the stateless JWT itself remains valid until its configured expiration unless
 * server-side token revocation is added.
 */
export async function logoutUser(_req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
}
