import mongoose from "mongoose";

/**
 * Establishes a MongoDB connection using Mongoose before the HTTP server starts.
 * Fails fast if MONGO_URI is missing, left as placeholder, or unreachable.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (!mongoUri || mongoUri === "your_mongodb_connection_string") {
    throw new Error(
      "MONGO_URI is not configured. Set a valid MongoDB connection string in backend/.env."
    );
  }

  const connection = await mongoose.connect(mongoUri);
  console.log(
    `MongoDB connected: ${connection.connection.host}/${connection.connection.name}`
  );
  return connection;
}
