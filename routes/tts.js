// routes/tts.js
import { Router } from "express";
import { generateTTS } from "../controllers/ttsController.js";

const router = Router();
router.post("/", generateTTS);
export default router;