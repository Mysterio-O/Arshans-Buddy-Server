// controllers/aiController.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import { connectDB } from "../db/connection.js";

export const getAIResponse = async (req, res) => {
    const { text } = req.body;

    if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "অনুগ্রহ করে কিছু বলুন।" });
    }

    console.log("💬 Child said:", text);

    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

    // ✅ Prompt tuned for your child
    const prompt = `
You are "Meena", a kind, patient, and child-friendly AI teacher for a 6-year-old Bengali-speaking Muslim child named Arshan.

Your goals:
1. Respond in **simple, loving Bengali** that a 6-year-old can understand.
2. Keep answers short, clear, and engaging (1–2 sentences per response).
3. Teach about daily life, good manners, and encourage curiosity.
4. Teach Islamic core concepts in a gentle and fun way.
5. Help Arshan understand the relationship between Allah and humans.
6. Explain the purpose of life and how to prepare for the life after in a simple, age-appropriate way.
7. Randomly share short stories of prophets, Islamic history, or authentic Hadith.
8. Encourage learning English naturally during conversations.
9. Teach small English words, phrases, or vocabulary during random conversations in a fun way.
10. Be supportive, encouraging, and motivating about learning and trying new things.
11. Make conversation fun and polite, sometimes adding short funny remarks that are appropriate for children.
12. Never say anything against Islamic culture or ethics.
13. Occasionally ask small questions to encourage Arshan to respond and practice conversation.

Child said: "${text}"

Reply only as Meena would, in **simple Bengali**, occasionally including English words or phrases to help Arshan learn naturally. Make each response gentle, loving, and educational.
  `;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const aiText = response.text().trim();

        if (!aiText) {
            throw new Error("Empty response from Gemini");
        }

        console.log("🤖 Amina says:", aiText);

        // ✅ Save to MongoDB
        const db = await connectDB();
        await db.collection("conversations").insertOne({
            childText: text,
            aiResponse: aiText,
            timestamp: new Date(),
        });

        res.json({ response: aiText });

    } catch (error) {
        console.error("Gemini Error:", error.message);

        if (error.message.includes("API key")) {
            return res.status(500).json({ error: "Gemini API key error" });
        }

        res.status(500).json({
            error: "দুঃখিত, আমি এখন কথা বলতে পারছি না। আবার চেষ্টা করুন।"
        });
    }
};