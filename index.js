// index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./db/connection.js";

import sttRouter from "./routes/stt.js";
import askRouter from "./routes/ask.js";
import ttsRouter from "./routes/tts.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors({
    origin:['http://localhost:5173', 'https://arshans-buddy.netlify.app']
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/audio", express.static("audio"));
// File upload
import fileUpload from "express-fileupload";
app.use(fileUpload({
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  abortOnLimit: true,
}));

// Routes
app.use("/api/stt", sttRouter);
app.use("/api/ask", askRouter);
app.use("/api/tts", ttsRouter);

// Test route
app.get("/", (req, res) => {
  res.send(`
    <h1>🎙️ Arshan's Buddy Server</h1>
    <p>Server is running! Save conversations in MongoDB.</p>
  `);
});

// Start server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
});