// controllers/sttController.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import axios from "axios";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const TEMP_DIR = path.join(__dirname, "../audio/temp");
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

export const transcribeAudio = async (req, res) => {
  try {
    if (!req.files || !req.files.audio) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    const audioFile = req.files.audio;
    const filePath = path.join(TEMP_DIR, `upload-${Date.now()}.webm`);
    await audioFile.mv(filePath);
    console.log("✅ Audio saved:", filePath);

    const audioBuffer = fs.readFileSync(filePath);
    fs.unlinkSync(filePath);

    const HF_API_KEY = process.env.HF_API_KEY;
    console.log("🔐 HF_API_KEY:", HF_API_KEY ? "Loaded ✅" : "Missing ❌");
    
    if (!HF_API_KEY) {
      return res.status(500).json({ error: "HF_API_KEY not set in .env" });
    }

    const MODEL_ID = "openai/whisper-small";
    const url = `https://api-inference.huggingface.co/models/${MODEL_ID}`;

    let response;
    for (let i = 0; i < 5; i++) {
      try {
        response = await axios.post(url, audioBuffer, {
          headers: {
            Authorization: `Bearer ${HF_API_KEY}`,
            "Content-Type": "audio/webm",
          },
          timeout: 30000,
        });

        if (response.data?.text) {
          const text = response.data.text.trim();
          console.log("🎙️ Transcribed:", text);
          return res.json({ text });
        }
      } catch (err) {
        if (err.response?.data?.error && err.response.data.error.includes("currently loading")) {
          const eta = err.response.data.estimated_time || 30;
          console.log(`⏳ Model loading... retry ${i + 1}/5 | ETA: ${eta} sec`);
          await new Promise(r => setTimeout(r, eta * 1000));
          continue;
        }

        if (err.response?.status === 401) {
          return res.status(401).json({ error: "Invalid or missing HF_API_KEY" });
        }

        console.error("Hugging Face error:", err.response?.data || err.message);
      }
    }

    return res.status(500).json({ error: "ভয়েস বুঝতে পারিনি। আবার চেষ্টা করুন।" });

  } catch (error) {
    console.error("STT Error:", error.message);
    return res.status(500).json({ error: "Internal server error" });
  }
};