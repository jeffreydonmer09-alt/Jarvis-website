import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false }));
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || "gpt-6.3-astra";

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(API_KEY) });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!API_KEY) return res.status(503).json({ error: "AI is not configured yet. Ask a parent to set the server's API key." });
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const safeMessages = messages.slice(-12).filter(m =>
      ["user", "assistant"].includes(m?.role) &&
      typeof m?.content === "string" &&
      m.content.length <= 4000
    );
    if (!safeMessages.length) return res.status(400).json({ error: "Send a message first." });

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        instructions: `You are J.A.R.V.I.S, a helpful, polite, concise personal assistant. Address the user respectfully as Sir when natural. You can answer general questions and help operate the website, but do not claim to control the phone, files, accounts, or smart devices unless an integration actually exists. Keep answers age-appropriate.`,
        input: safeMessages.map(m => ({ role: m.role, content: m.content })),
        tools: [{ type: "web_search" }],
        max_output_tokens: 500
      })
    });
    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || "The AI provider returned an error.";
      return res.status(response.status).json({ error: message });
    }
    const reply = data.output_text ||
      data.output?.flatMap(x => x.content || []).find(x => x.type === "output_text")?.text ||
      "I couldn't generate a response.";
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ error: "JARVIS server error. Please try again." });
  }
});

app.listen(PORT, () => console.log(`JARVIS running on http://localhost:${PORT}`));
