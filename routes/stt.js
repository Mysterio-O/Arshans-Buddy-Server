// routes/stt.js
import { Router } from "express";
import { transcribeAudio } from "../controllers/sttController.js";

const router = Router();

router.post("/", transcribeAudio);

export default router;