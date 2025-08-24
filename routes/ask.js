// routes/ask.js
import { Router } from "express";
import { getAIResponse } from "../controllers/aiController.js";

const router = Router();
router.post("/", getAIResponse);
export default router;