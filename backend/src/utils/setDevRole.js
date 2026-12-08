import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User, { USER_ROLES } from "../models/User.js";

/**
 * Development-only CLI helper to update an existing user's role in MongoDB
 * so role-based authorization middleware can be tested without exposing
 * privileged role assignment in public HTTP endpoints.
 *
 * Usage: npm run dev:set-role -- <email> <participant|coordinator|admin>
 */
async function setDevRole() {
  if (process.env.NODE_ENV === "production") {
    console.error("Refusing to run dev role helper in production environment.");
    process.exit(1);
  }

  const [emailArg, roleArg] = process.argv.slice(2);
  if (!emailArg || !roleArg) {
    console.error(
      "Usage: npm run dev:set-role -- <email> <participant|coordinator|admin>"
    );
    process.exit(1);
  }

  const email = emailArg.trim().toLowerCase();
  const role = roleArg.trim();

  if (!USER_ROLES.includes(role)) {
    console.error(`Invalid role "${role}". Allowed: ${USER_ROLES.join(", ")}`);
    process.exit(1);
  }

  try {
    await connectDB();
    const user = await User.findOneAndUpdate(
      { email },
      { role },
      { new: true, runValidators: true }
    );

    if (!user) {
      console.error(`No user found with email: ${email}`);
      process.exitCode = 1;
      return;
    }

    console.log(`Updated role for ${user.email} to "${user.role}".`);
  } finally {
    await mongoose.disconnect();
  }
}

setDevRole().catch((error) => {
  console.error("Failed to update user role:", error.message);
  process.exit(1);
});
