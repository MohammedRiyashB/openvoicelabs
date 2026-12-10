import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import crypto from "node:crypto";
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { Client } from "@gradio/client";

const app = express();
const PORT = Number(process.env.PORT || 10000);
const HF_TTS_SPACE = process.env.HF_TTS_SPACE || "fdaudens/kokoro-mcp";
const HF_TOKEN = process.env.HF_TOKEN || "";
let kokoroClientPromise = null;
let kokoroEndpointPromise = null;
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "https://openvoicelabs.web.app,https://openvoicelabs.firebaseapp.com,http://localhost:5000,http://127.0.0.1:5000")
  .split(",").map((origin) => origin.trim()).filter(Boolean);

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 86400
}));
app.use(express.json({ limit: "1mb" }));

const apiLimiter = rateLimit({
  windowMs: 60_000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "rate_limit", message: "Too many requests. Please wait a moment and try again." }
});
app.use("/api/", apiLimiter);

let firebaseAuth = null;
try {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (raw) {
    const serviceAccount = JSON.parse(raw);
    if (!getApps().length) initializeApp({ credential: cert(serviceAccount) });
    firebaseAuth = getAuth();
  }
} catch (error) {
  console.error("Firebase Admin initialization failed:", error.message);
}

function requireFirebaseUser(req, res, next) {
  if (!firebaseAuth) {
    return res.status(503).json({
      error: "auth_not_configured",
      message: "Configure FIREBASE_SERVICE_ACCOUNT_JSON in the Render environment."
    });
  }
  const match = (req.headers.authorization || "").match(/^Bearer\s+(.+)$/i);
  if (!match) return res.status(401).json({ error: "unauthorized", message: "A Firebase sign-in token is required." });
  firebaseAuth.verifyIdToken(match[1])
    .then((decoded) => { req.user = { uid: decoded.uid, email: decoded.email || null }; next(); })
    .catch(() => res.status(401).json({ error: "invalid_token", message: "Your sign-in session expired. Please sign in again." }));
}

app.get("/", (_req, res) => res.json({ name: "OpenVoiceLabs API", status: "online", health: "/api/health" }));
app.get("/api/health", (_req, res) => res.json({
  status: "ok",
  service: "openvoicelabs-backend",
  timestamp: new Date().toISOString(),
  integrations: {
    firebaseAuth: Boolean(firebaseAuth),
    openRouter: Boolean(process.env.OPENROUTER_API_KEY),
    openRouterModel: process.env.OPENROUTER_MODEL || "openrouter/free",
    textToSpeech: true,
    ttsProvider: HF_TTS_SPACE
  }
}));

app.post("/api/v1/agents/session", requireFirebaseUser, (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim().slice(0, 80) : "OpenVoice assistant";
  const instructions = typeof req.body?.instructions === "string" ? req.body.instructions.trim().slice(0, 4000) : "";
  const greeting = typeof req.body?.greeting === "string" ? req.body.greeting.trim().slice(0, 500) : "Hello! How can I help you?";
  res.status(201).json({
    sessionId: crypto.randomUUID(),
    agent: { name, greeting, instructions },
    userId: req.user.uid,
    mode: "text-chat",
    message: "Text conversation session created. Live audio transport is not enabled yet."
  });
});

app.post("/api/v1/agents/chat", requireFirebaseUser, async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message || message.length > 4000) {
    return res.status(400).json({ error: "invalid_message", message: "Enter a message between 1 and 4000 characters." });
  }
  if (!process.env.OPENROUTER_API_KEY) {
    return res.status(503).json({ error: "provider_not_configured", message: "Add OPENROUTER_API_KEY in Render environment settings." });
  }
  const agent = req.body?.agent && typeof req.body.agent === "object" ? req.body.agent : {};
  const instructions = typeof agent.instructions === "string" ? agent.instructions.slice(0, 4000) : "";
  const model = process.env.OPENROUTER_MODEL || "openrouter/free";
  try {
    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.APP_URL || "https://openvoicelabs.web.app",
        "X-Title": "OpenVoiceLabs"
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: instructions || "You are OpenVoiceLabs, a helpful, friendly, concise conversational voice assistant. Respond naturally as if speaking aloud. Do not claim to perform actions you cannot perform." },
          { role: "user", content: message }
        ],
        temperature: 0.7,
        max_tokens: 700
      }),
      signal: AbortSignal.timeout(45_000)
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("OpenRouter request failed:", upstream.status, data?.error?.message || "unknown error");
      return res.status(upstream.status === 429 ? 429 : 502).json({
        error: "llm_provider_error",
        message: upstream.status === 429 ? "The AI provider is busy or rate-limited. Try again shortly." : "The AI provider could not complete this request. Check the provider key, model and account limits."
      });
    }
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return res.status(502).json({ error: "empty_provider_response", message: "The AI provider returned an empty response." });
    }
    res.json({ reply: reply.trim(), model: data.model || model, usage: data.usage || null });
  } catch (error) {
    console.error("Agent chat error:", error.message);
    res.status(error.name === "TimeoutError" ? 504 : 502).json({
      error: "upstream_unavailable",
      message: error.name === "TimeoutError" ? "The AI response timed out. Please try again." : "Could not reach the AI provider."
    });
  }
});


async function getKokoroClientAndEndpoint() {
  if (!kokoroClientPromise) {
    kokoroClientPromise = Client.connect(HF_TTS_SPACE, HF_TOKEN ? { token: HF_TOKEN } : {});
  }
  try {
    const client = await kokoroClientPromise;
    if (!kokoroEndpointPromise) {
      kokoroEndpointPromise = client.view_api().then((api) => {
        const named = Object.entries(api?.named_endpoints || {});
        const unnamed = Object.entries(api?.unnamed_endpoints || {});
        const endpoints = [...named, ...unnamed];
        const selected = endpoints.find(([name]) => /text_to_audio|text.?to.?speech|tts/i.test(name)) || endpoints[0];
        if (!selected) throw new Error("The configured Hugging Face Space has no callable Gradio endpoint.");
        return selected[0].startsWith("/") ? selected[0] : "/" + selected[0];
      });
    }
    return { client, endpoint: await kokoroEndpointPromise };
  } catch (error) {
    kokoroClientPromise = null;
    kokoroEndpointPromise = null;
    throw error;
  }
}

app.post("/api/v1/tts/generate", requireFirebaseUser, async (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const speed = req.body?.speed === undefined ? 1 : Number(req.body.speed);
  if (!text || text.length > 5000) {
    return res.status(400).json({ error: "invalid_text", message: "Enter text between 1 and 5000 characters." });
  }
  if (!Number.isFinite(speed) || speed < 0.5 || speed > 2) {
    return res.status(400).json({ error: "invalid_speed", message: "Speech speed must be between 0.5x and 2.0x." });
  }
  try {
    const { client, endpoint } = await getKokoroClientAndEndpoint();
    const prediction = await client.predict(endpoint, [text, speed]);
    const audioFile = Array.isArray(prediction?.data)
      ? prediction.data.find((item) => item && typeof item === "object" && (typeof item.url === "string" || typeof item.path === "string"))
      : null;
    const fileLocation = audioFile?.url || audioFile?.path;
    if (!fileLocation) {
      console.error("Kokoro returned an unexpected audio result.");
      return res.status(502).json({ error: "invalid_tts_output", message: "The speech provider did not return an audio file. Please try again." });
    }
    const spaceBase = /^https?:\/\//i.test(HF_TTS_SPACE)
      ? HF_TTS_SPACE
      : "https://" + HF_TTS_SPACE.replace("/", "-") + ".hf.space";
    const audioUrl = new URL(fileLocation, spaceBase).toString();
    const audioResponse = await fetch(audioUrl, { signal: AbortSignal.timeout(90_000) });
    if (!audioResponse.ok) {
      console.error("Could not download Kokoro audio:", audioResponse.status);
      return res.status(502).json({ error: "tts_audio_unavailable", message: "The speech provider created audio but it could not be retrieved. Please try again." });
    }
    const audioBuffer = Buffer.from(await audioResponse.arrayBuffer());
    if (!audioBuffer.length || audioBuffer.length > 30 * 1024 * 1024) {
      return res.status(502).json({ error: "invalid_audio_size", message: "The provider returned an invalid or oversized audio file." });
    }
    const upstreamType = (audioResponse.headers.get("content-type") || "").split(";")[0].toLowerCase();
    const audioType = upstreamType.startsWith("audio/") ? upstreamType : "audio/wav";
    res.set({
      "Content-Type": audioType,
      "Content-Length": String(audioBuffer.length),
      "Content-Disposition": 'inline; filename="openvoicelabs-kokoro.wav"',
      "Cache-Control": "no-store",
      "X-TTS-Provider": "Kokoro-82M"
    });
    return res.status(200).send(audioBuffer);
  } catch (error) {
    console.error("Kokoro TTS generation failed:", error?.message || error);
    const timedOut = error?.name === "TimeoutError" || /timeout/i.test(error?.message || "");
    return res.status(timedOut ? 504 : 502).json({
      error: timedOut ? "tts_timeout" : "tts_provider_error",
      message: timedOut
        ? "Speech generation took too long. Try a shorter script or retry shortly."
        : "The free Kokoro speech service is unavailable or busy. Please retry in a moment."
    });
  }
});

app.use((err, _req, res, _next) => {
  if (err?.type === "entity.too.large") return res.status(413).json({ error: "payload_too_large", message: "Request body is too large." });
  if (err?.message?.includes("CORS")) return res.status(403).json({ error: "cors_blocked", message: "This website origin is not allowed." });
  console.error("Unhandled API error:", err);
  res.status(500).json({ error: "internal_error", message: "An unexpected server error occurred." });
});

app.listen(PORT, "0.0.0.0", () => console.log(`OpenVoiceLabs backend listening on port ${PORT}`));
