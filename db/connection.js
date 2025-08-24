// db/connection.js
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

let client;
let db;

export const connectDB = async () => {
  if (db) return db; // Already connected

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is missing in .env");
  }

  client = new MongoClient(uri);

  try {
    await client.connect();
    console.log("✅ Connected to MongoDB");
    db = client.db(); // Use database from URI
    return db;
  } catch (err) {
    console.error("❌ DB Connection Failed:", err.message);
    process.exit(1);
  }
};

// Optional: Close connection (useful in tests)
export const closeDB = async () => {
  if (client) {
    await client.close();
    db = null;
  }
};