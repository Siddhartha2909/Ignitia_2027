import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AUTH_COOKIE_NAME, getJwtSecret } from "../utils/generateToken.js";
import { AppError } from "./errorMiddleware.js";

/**
 * Verifies the HttpOnly JWT cookie, loads the active database user,
 * and attaches the verified user document to req.user.
 */
export async function protect(req, _res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      return next(new AppError("Authentication required. Please log in.", 401));
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded?.id) {
      return next(new AppError("Invalid authentication token", 401));
    }

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return next(
        new AppError("User belonging to this token no longer exists", 401)
      );
    }

    if (!user.isActive) {
      return next(
        new AppError("Account is inactive. Please contact support.", 403)
      );
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
