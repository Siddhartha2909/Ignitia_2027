import jwt from "jsonwebtoken";

export const AUTH_COOKIE_NAME = "ignitia_token";

const DURATION_UNITS_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

/**
 * Converts JWT_EXPIRES_IN strings (e.g. "1d", "12h", "30m", "3600") to milliseconds
 * so cookie maxAge stays aligned with JWT expiration.
 */
export function parseDurationToMs(duration) {
  if (typeof duration === "number" && Number.isFinite(duration)) {
    return duration * 1000;
  }

  const trimmed = String(duration || "1d").trim();
  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed) * 1000;
  }

  const match = /^(\d+)([smhd])$/i.exec(trimmed);
  if (!match) {
    return DURATION_UNITS_MS.d;
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  return value * DURATION_UNITS_MS[unit];
}

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret === "your_long_random_secret") {
    throw new Error(
      "JWT_SECRET is not configured. Set a strong secret in backend/.env."
    );
  }
  return secret;
}

/**
 * Generates a signed JWT containing only the user's database ID.
 * Role and active status are always resolved fresh from MongoDB.
 */
export function generateToken(userId) {
  const expiresIn = process.env.JWT_EXPIRES_IN?.trim() || "1d";
  return jwt.sign({ id: String(userId) }, getJwtSecret(), { expiresIn });
}

function resolveCookieSecurity() {
  const isHostedHttps =
    process.env.NODE_ENV === "production" ||
    process.env.RENDER === "true" ||
    Boolean(process.env.RENDER_EXTERNAL_URL);
  const secureOverride = process.env.COOKIE_SECURE?.trim().toLowerCase();
  const secure =
    secureOverride === "true"
      ? true
      : secureOverride === "false"
        ? false
        : isHostedHttps;

  const sameSiteOverride = process.env.COOKIE_SAME_SITE?.trim().toLowerCase();
  const sameSite =
    sameSiteOverride === "strict" ||
    sameSiteOverride === "lax" ||
    sameSiteOverride === "none"
      ? sameSiteOverride
      : isHostedHttps && secure
        ? "none"
        : "lax";

  return {
    secure,
    sameSite,
  };
}

export function getCookieOptions() {
  const expiresIn = process.env.JWT_EXPIRES_IN?.trim() || "1d";
  const { secure, sameSite } = resolveCookieSecurity();

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: "/",
    maxAge: parseDurationToMs(expiresIn),
  };
}

export function getClearCookieOptions() {
  const { secure, sameSite } = resolveCookieSecurity();

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: "/",
  };
}
