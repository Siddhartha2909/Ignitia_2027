import "dotenv/config";
import { pathToFileURL } from "node:url";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import { handleRazorpayWebhook } from "./controllers/paymentController.js";
import { AppError, errorHandler, notFound } from "./middleware/errorMiddleware.js";
import { getJwtSecret } from "./utils/generateToken.js";

const DEFAULT_LOCAL_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:8080",
  "http://127.0.0.1:8080",
  "http://localhost:8081",
  "http://127.0.0.1:8081",
];

function parseAllowedOrigins() {
  const rawOrigins = [
    process.env.FRONTEND_URL,
    process.env.CORS_ORIGINS,
  ]
    .filter(Boolean)
    .join(",");

  const configuredOrigins = rawOrigins
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  return Array.from(new Set([...configuredOrigins, ...DEFAULT_LOCAL_ORIGINS]));
}

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  const allowedOrigins = parseAllowedOrigins();

  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser tools (Postman, curl, server-to-server) with no Origin header.
        if (!origin) {
          return callback(null, true);
        }
        const normalizedOrigin = origin.trim().replace(/\/+$/, "");
        if (allowedOrigins.includes(normalizedOrigin)) {
          return callback(null, true);
        }
        return callback(new AppError("Origin not allowed by CORS", 403));
      },
      credentials: true,
    })
  );

  // Raw JSON body required before express.json() for Razorpay webhook HMAC verification.
  app.post(
    "/api/payment/webhook",
    express.raw({ type: "application/json", limit: "100kb" }),
    handleRazorpayWebhook
  );

  app.use(express.json({ limit: "10kb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "IGNITIA Backend is running",
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/registration", registrationRoutes);
  app.use("/api/payment", paymentRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export async function startServer() {
  getJwtSecret();
  await connectDB();

  const app = createApp();
  const port = Number(process.env.PORT) || 5000;

  return new Promise((resolve) => {
    const server = app.listen(port, () => {
      console.log(
        `IGNITIA Backend listening on port ${port} (${process.env.NODE_ENV || "development"})`
      );
      resolve(server);
    });
  });
}

const isDirectExecution =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  startServer().catch((error) => {
    console.error("Failed to start IGNITIA Backend:", error.message);
    process.exit(1);
  });
}
