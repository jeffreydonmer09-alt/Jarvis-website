
import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "node:path";

const app = express();

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = process.env.OPENROUTER_MODEL || "openrouter/free";
const PUBLIC_DIR = path.resolve(process.cwd(), "public");

app.set("trust proxy", 1);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));

app.use(
  "/api/",
  rateLimit({
    windowMs: 60_000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false
  })
);

// Website files
app.use(express.static(PUBLIC_DIR));

// Homepage
app.get("/", (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(API_KEY),
    provider: "OpenRouter"
  });
});

// JARVIS AI chat
app.post("/api/chat", async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(503).json({
        error: "JARVIS AI is not configured. Check the server settings."
      });
    }

    const messages = Array.isArray(req.body?.messages)
      ? req.body.messages
      : [];

    const safeMessages = messages
      .slice(-12)
      .filter(
        m =>
          ["user", "assistant"].includes(m?.role) &&
          typeof m?.content === "string" &&
          m.content.length <= 4000
      );

    if (!safeMessages.length) {
      return res.status(400).json({
        error: "Send a message first."
      });
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://jarvis-website-wc4d.onrender.com",
          "X-Title": "J.A.R.V.I.S"
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            {
              role: "system",
              content:
                "You are J.A.R.V.I.S, a helpful, polite, concise personal assistant. Address the user respectfully as Sir when natural. Never claim to control devices, files, accounts, or phones unless an integration actually exists. Keep answers age-appropriate."
            },
            ...safeMessages
          ],
          max_tokens: 500
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenRouter error:", data);

      return res.status(response.status).json({
        error:
          data?.error?.message ||
          "OpenRouter returned an error. Please try again."
      });
    }

    const reply =
      data.choices?.[0]?.message?.content ||
      "I couldn't generate a response.";

    res.json({ reply });

  } catch (error) {
    console.error("JARVIS error:", error);

    res.status(500).json({
      error: "JARVIS server error. Please try again."
    });
  }
});

app.listen(PORT, () => {
  console.log(`JARVIS running on port ${PORT}`);
});
