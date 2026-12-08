import { USER_ROLES } from "../models/User.js";
import { AppError } from "./errorMiddleware.js";

/**
 * Restricts route access to users whose verified database role is included
 * in allowedRoles. Must run after the `protect` authentication middleware.
 */
export function allowRoles(...allowedRoles) {
  const invalidRoles = allowedRoles.filter(
    (role) => !USER_ROLES.includes(role)
  );
  if (invalidRoles.length > 0) {
    throw new Error(
      `Invalid role(s) passed to allowRoles: ${invalidRoles.join(", ")}`
    );
  }

  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required. Please log in.", 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          "Access denied. You do not have permission to perform this action.",
          403
        )
      );
    }

    next();
  };
}
