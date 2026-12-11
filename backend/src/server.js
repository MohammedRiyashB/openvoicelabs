import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import crypto from "node:crypto";
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { Client, handle_file } from "@gradio/client";

const app = express();
const PORT = Number(process.env.PORT || 10000);
const CHATTERBOX_SPACE = process.env.HF_TTS_SPACE || "Earthaioa/OpenVoiceLabs-TTS";
const QWEN_SPACE = process.env.HF_QWEN_TTS_SPACE || "Earthaioa/OpenVoiceLabs-Qwen";
const ACE_STEP_SPACE = process.env.HF_MUSIC_SPACE || "Earthaioa/openvoicelabs";
const QWEN_LANGUAGES = { en:"English", zh:"Chinese", ja:"Japanese", ko:"Korean", de:"German", fr:"French", ru:"Russian", pt:"Portuguese", es:"Spanish", it:"Italian" };
const INDICF5_SPACE = process.env.HF_INDIC_TTS_SPACE || "ai4bharat/IndicF5";
const spaceClients = new Map();
const spaceEndpoints = new Map();
const CHATTERBOX_LANGUAGES = ["ar","da","de","el","en","es","fi","fr","he","hi","it","ja","ko","ms","nl","no","pl","pt","ru","sv","sw","tr","zh"];
const INDIC_LANGUAGES = ["as","bn","gu","hi","kn","ml","mr","or","pa","ta","te"];
const SVARA_LANGUAGES = {
  as:"Assamese (অসমীয়া)", bn:"Bengali (বাংলা)", bho:"Bhojpuri (भोजपुरी)", brx:"Bodo (बर’/बड़ो)",
  hne:"Chhattisgarhi (छत्तीसगढ़ी)", doi:"Dogri (डोगरी)", gu:"Gujarati (ગુજરાતી)", hi:"Hindi (हिन्दी)",
  kn:"Kannada (ಕನ್ನಡ)", mai:"Maithili (मैथिली)", mag:"Magahi (मगही)", ml:"Malayalam (മലയാളം)",
  mr:"Marathi (मराठी)", ne:"Nepali (नेपाली)", pa:"Punjabi (ਪੰਜਾਬੀ)", sa:"Sanskrit (संस्कृतम्)",
  ta:"Tamil (தமிழ்)", te:"Telugu (తెలుగు)", "en-IN":"English (Indian)"
};
const SVARA_SPACE = process.env.HF_SVARA_TTS_SPACE || "kenpath/svara-tts";
const LANGUAGE_NAMES = {
  ar:"Arabic", da:"Danish", de:"German", el:"Greek", en:"English", "en-IN":"English (Indian)", es:"Spanish", fi:"Finnish",
  fr:"French", he:"Hebrew", hi:"Hindi", it:"Italian", ja:"Japanese", ko:"Korean", ms:"Malay",
  nl:"Dutch", no:"Norwegian", pl:"Polish", pt:"Portuguese", ru:"Russian", sv:"Swedish",
  sw:"Swahili", tr:"Turkish", zh:"Chinese", as:"Assamese", bn:"Bengali", bho:"Bhojpuri", brx:"Bodo", hne:"Chhattisgarhi", doi:"Dogri", gu:"Gujarati",
  kn:"Kannada", mai:"Maithili", mag:"Magahi", ml:"Malayalam", mr:"Marathi", ne:"Nepali", or:"Odia", pa:"Punjabi", sa:"Sanskrit", ta:"Tamil", te:"Telugu"
};
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "https://openvoicelabs.web.app,https://openvoicelabs.firebaseapp.com,http://localhost:5000,http://127.0.0.1:5000")
  .split(",").map((origin) => origin.trim()).filter(Boolean);


let openRouterChatCache = { expiresAt: 0, models: [], fetchedAt: null };

async function fetchOpenRouterChatCatalog(forceRefresh = false) {
  if (!forceRefresh && openRouterChatCache.expiresAt > Date.now()) return openRouterChatCache;
  const headers = process.env.OPENROUTER_API_KEY
    ? { Authorization: "Bearer " + process.env.OPENROUTER_API_KEY }
    : {};
  const response = await fetch("https://openrouter.ai/api/v1/models?output_modalities=text", {
    headers,
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error("OpenRouter chat model catalogue returned HTTP " + response.status + ".");
  const payload = await response.json();
  const models = (payload?.data || []).filter((item) => {
    const architecture = item.architecture || {};
    const inputs = architecture.input_modalities || item.input_modalities || [];
    const outputs = architecture.output_modalities || item.output_modalities || [];
    const pricing = item.pricing || {};
    const requiredPrices = pricing.prompt !== undefined && pricing.prompt !== null &&
      pricing.completion !== undefined && pricing.completion !== null &&
      Number.isFinite(Number(pricing.prompt)) && Number.isFinite(Number(pricing.completion));
    const allPricesZero = Object.values(pricing).every((value) => {
      if (value === null || value === undefined || value === "") return true;
      const amount = Number(value);
      return Number.isFinite(amount) && amount === 0;
    });
    return inputs.includes("text") && outputs.includes("text") &&
      requiredPrices && Number(pricing.prompt) === 0 &&
      Number(pricing.completion) === 0 && allPricesZero;
  }).map((item) => ({
    id: item.id,
    name: item.name || item.id,
    description: typeof item.description === "string" ? item.description : "",
    contextLength: Number(item.context_length) || null,
    author: item.id?.split("/")[0] || "",
    pricing: { prompt: item.pricing.prompt, completion: item.pricing.completion },
    isFree: true
  })).sort((a, b) => a.name.localeCompare(b.name));

  openRouterChatCache = {
    expiresAt: Date.now() + 5 * 60 * 1000,
    models,
    fetchedAt: new Date().toISOString()
  };
  return openRouterChatCache;
}

async function requestFreeOpenRouterText(messages, options = {}) {
  if (!process.env.OPENROUTER_API_KEY) {
    const error = new Error("The script writer is not configured.");
    error.status = 503;
    throw error;
  }

  const requestModel = async (model) => {
    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.OPENROUTER_API_KEY,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.APP_URL || "https://openvoicelabs.web.app",
        "X-Title": "OpenVoiceLabs"
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: Number.isFinite(Number(options.temperature)) ? Number(options.temperature) : 0.55,
        max_tokens: Math.min(2600, Math.max(300, Number(options.maxTokens) || 1400))
      }),
      signal: AbortSignal.timeout(30000)
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const error = new Error(payload?.error?.message || payload?.message || "The selected free model is unavailable.");
      error.status = upstream.status;
      throw error;
    }
    const message = payload?.choices?.[0]?.message?.content;
    const content = (typeof message === "string" ? message : Array.isArray(message)
      ? message.map((part) => typeof part?.text === "string" ? part.text : "").join("")
      : "").trim();
    if (!content) {
      const error = new Error("The AI model returned an empty answer.");
      error.status = 502;
      throw error;
    }
    return { content, model: payload.model || model };
  };

  // Try the automatic free route immediately; do not make the normal case wait
  // for a separate text-model catalogue request before writing starts.
  let lastError = null;
  try {
    return await requestModel("openrouter/free");
  } catch (error) {
    lastError = error;
    console.warn("Automatic free script model unavailable:", error?.status || "", String(error?.message || "").slice(0, 180));
    if (error?.status === 401 || error?.status === 403) throw error;
  }

  // Discover verified $0 text models only when the automatic free route fails.
  try {
    const catalog = await fetchOpenRouterChatCatalog();
    const freeModels = (catalog.models || []).filter((model) =>
      model.isFree === true && typeof model.id === "string" && model.id && model.id !== "openrouter/free"
    );
    for (let index = freeModels.length - 1; index > 0; index--) {
      const swapIndex = crypto.randomInt(index + 1);
      [freeModels[index], freeModels[swapIndex]] = [freeModels[swapIndex], freeModels[index]];
    }
    for (const item of freeModels.slice(0, 2)) {
      try {
        return await requestModel(item.id);
      } catch (error) {
        lastError = error;
        console.warn("Free script fallback unavailable:", item.id, error?.status || "");
        if (error?.status === 401 || error?.status === 403) throw error;
      }
    }
  } catch (error) {
    if (error?.status === 401 || error?.status === 403) throw error;
    console.warn("Free script model discovery unavailable:", error?.message || error);
  }

  const failure = new Error("The script writer could not complete this request.");
  failure.status = lastError?.status === 429 ? 429 : lastError?.status === 504 ? 504 : 502;
  throw failure;
}

let openRouterSpeechCache = { expiresAt: 0, models: [], fetchedAt: null };

// OpenRouter's model pages currently publish these two Fish Audio variants at $0.
// They are retained as a fail-safe if the catalogue endpoint omits a newly listed
// free variant or the live discovery request is temporarily unavailable.
const VERIFIED_FREE_OPENROUTER_TTS_FALLBACKS = [
  {
    id: "fish-audio/s2.1-pro-free:free",
    name: "Fish Audio: S2.1 Pro Free",
    description: "Verified $0 Fish Audio TTS model for low-volume use.",
    providers: ["Fish Audio"],
    voices: [],
    voiceMode: "prompt",
    voiceCount: 0,
    formats: ["mp3"],
    speedRange: null,
    supportsInstructions: true,
    languages: [],
    languageCount: 0,
    pricing: { prompt: "0", completion: "0" },
    pricingStatus: "free",
    isFree: true
  },
  {
    id: "fish-audio/s3-pro:free",
    name: "Fish Audio: S3 Pro Free",
    description: "Verified $0 Fish Audio S3 Pro text-to-speech model.",
    providers: ["Fish Audio"],
    voices: [],
    voiceMode: "prompt",
    voiceCount: 0,
    formats: ["mp3"],
    speedRange: null,
    supportsInstructions: true,
    languages: [],
    languageCount: 0,
    pricing: { prompt: "0", completion: "0" },
    pricingStatus: "free",
    isFree: true
  }
];

async function fetchOpenRouterSpeechCatalog(forceRefresh = false) {
  if (!forceRefresh && openRouterSpeechCache.expiresAt > Date.now()) return openRouterSpeechCache;

  const headers = process.env.OPENROUTER_API_KEY
    ? { Authorization: "Bearer " + process.env.OPENROUTER_API_KEY }
    : {};
  const [modelsResponse, speechResponse] = await Promise.all([
    fetch("https://openrouter.ai/api/v1/models?output_modalities=speech", {
      headers,
      signal: AbortSignal.timeout(20000)
    }).catch(() => null),
    fetch("https://openrouter.ai/api/v1/audio/speech/models", {
      headers,
      signal: AbortSignal.timeout(20000)
    }).catch(() => null)
  ]);

  const modelsPayload = modelsResponse?.ok
    ? await modelsResponse.json().catch(() => ({ data: [] }))
    : { data: [] };
  const speechPayload = speechResponse?.ok
    ? await speechResponse.json().catch(() => ({ data: [] }))
    : { data: [] };

  const normalizeModelId = (value) => String(value || "").replace(/:(free|nitro)$/i, "");
  const speechById = new Map();
  for (const speechModel of speechPayload?.data || []) {
    if (!speechModel?.id) continue;
    speechById.set(speechModel.id, speechModel);
    const normalizedId = normalizeModelId(speechModel.id);
    if (!speechById.has(normalizedId)) speechById.set(normalizedId, speechModel);
  }

  const speechAliases = {
    "fish-audio/s2.1-pro-free:free": "fish-audio/s2.1-pro",
    "fish-audio/s3-pro:free": "fish-audio/s3-pro"
  };
  const liveModels = (modelsPayload?.data || [])
    .filter((item) => {
      const architecture = item.architecture || {};
      const inputs = architecture.input_modalities || item.input_modalities || [];
      const outputs = architecture.output_modalities || item.output_modalities || [];
      const isSpeechOutput = Array.isArray(outputs) && outputs.includes("speech");
      const acceptsText = Array.isArray(inputs) && inputs.includes("text");
      const pricing = item.pricing && typeof item.pricing === "object" ? item.pricing : {};
      const prompt = pricing.prompt;
      const completion = pricing.completion;
      const requiredPricesPresent = prompt !== undefined && prompt !== null && prompt !== "" &&
        completion !== undefined && completion !== null && completion !== "" &&
        Number.isFinite(Number(prompt)) && Number.isFinite(Number(completion));
      const allPublishedPricesZero = Object.values(pricing).every((value) => {
        if (value === null || value === undefined || value === "") return true;
        const amount = Number(value);
        return Number.isFinite(amount) && amount === 0;
      });
      return isSpeechOutput && acceptsText && requiredPricesPresent &&
        Number(prompt) === 0 && Number(completion) === 0 && allPublishedPricesZero;
    })
    .map((item) => {
      const speechModel = speechById.get(item.id) ||
        speechById.get(normalizeModelId(item.id)) ||
        speechById.get(speechAliases[item.id]) ||
        {};
      const speechOutput = (speechModel.output_modalities || [])
        .find((modality) => modality.type === "speech") || {};
      const supported = speechOutput.supported_parameters || {};
      const voiceParameter = supported.voice || null;
      const voices = Array.isArray(voiceParameter?.values)
        ? voiceParameter.values
        : (Array.isArray(item.supported_voices) ? item.supported_voices : []);
      const formats = Array.isArray(supported.response_format?.values) && supported.response_format.values.length
        ? supported.response_format.values
        : ["mp3"];
      const speedRange = supported.speed?.type === "range"
        ? { min: Number(supported.speed.min), max: Number(supported.speed.max) }
        : null;
      const providers = [...new Set((speechModel.endpoints || [])
        .map((endpoint) => endpoint.provider_name)
        .filter(Boolean))];
      const languages = Array.isArray(speechOutput.languages) ? speechOutput.languages
        : (Array.isArray(speechModel.languages) ? speechModel.languages
          : (Array.isArray(item.languages) ? item.languages : []));
      return {
        id: item.id,
        name: item.name || speechModel.name || item.id,
        description: item.description || speechModel.description || "",
        providers: providers.length ? providers : [String(item.id).split("/")[0] || "OpenRouter"],
        voices,
        voiceMode: voices.length ? "preset" : voiceParameter?.type === "unknown" ? "prompt" : "default",
        voiceCount: voices.length,
        formats,
        speedRange: speedRange && Number.isFinite(speedRange.min) && Number.isFinite(speedRange.max) ? speedRange : null,
        supportsInstructions: Object.hasOwn(supported, "instructions"),
        languages: languages.filter((value) => typeof value === "string"),
        languageCount: languages.filter((value) => typeof value === "string").length,
        pricing: { prompt: item.pricing.prompt, completion: item.pricing.completion },
        pricingStatus: "free",
        isFree: true
      };
    });

  // Start with the verified $0 models, then enrich/replace them with live API records.
  // This keeps the UI and generation validator consistent during transient API failures.
  const modelsById = new Map(
    VERIFIED_FREE_OPENROUTER_TTS_FALLBACKS.map((model) => [model.id, { ...model }])
  );
  for (const model of liveModels) {
    const fallback = modelsById.get(model.id) || {};
    modelsById.set(model.id, { ...fallback, ...model });
  }
  const models = [...modelsById.values()]
    .filter((model) => model.isFree === true && model.pricingStatus === "free")
    .sort((a, b) => a.name.localeCompare(b.name));

  openRouterSpeechCache = {
    expiresAt: Date.now() + 5 * 60 * 1000,
    models,
    fetchedAt: new Date().toISOString()
  };
  return openRouterSpeechCache;
}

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
app.use(express.json({ limit: "32mb" }));
app.use("/api/", rateLimit({
  windowMs: 60_000, limit: 30, standardHeaders: "draft-7", legacyHeaders: false,
  message: { error: "rate_limit", message: "Too many requests. Please wait a moment and try again." }
}));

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

function detectTtsLanguageCode(text) {
  const value = String(text || "");
  const checks = [
    [/[஀-௿]/, "ta"], [/[ఀ-౿]/, "te"],
    [/[ಀ-೿]/, "kn"], [/[ഀ-ൿ]/, "ml"],
    [/[ऀ-ॿ]/, "hi"], [/[ঀ-৿]/, "bn"],
    [/[઀-૿]/, "gu"], [/[਀-੿]/, "pa"],
    [/[؀-ۿ]/, "ar"], [/[぀-ヿ]/, "ja"],
    [/[가-힯]/, "ko"], [/[一-鿿]/, "zh"]
  ];
  return checks.find(([pattern]) => pattern.test(value))?.[1] || "en";
}

function requireFirebaseUser(req, res, next) {
  if (!firebaseAuth) return res.status(503).json({
    error: "auth_not_configured", message: "Configure FIREBASE_SERVICE_ACCOUNT_JSON in the Render environment."
  });
  const match = (req.headers.authorization || "").match(/^Bearer\s+(.+)$/i);
  if (!match) return res.status(401).json({ error: "unauthorized", message: "A Firebase sign-in token is required." });
  firebaseAuth.verifyIdToken(match[1])
    .then((decoded) => { req.user = { uid: decoded.uid, email: decoded.email || null }; next(); })
    .catch(() => res.status(401).json({ error: "invalid_token", message: "Your Firebase sign-in session expired. Please sign in again." }));
}

app.get("/", (_req, res) => res.json({ name: "OpenVoiceLabs API", status: "online", health: "/api/health" }));
app.get("/api/health", (_req, res) => res.json({
  status: "ok",
  service: "openvoicelabs-backend",
  timestamp: new Date().toISOString(),
  integrations: {
    firebaseAuth: Boolean(firebaseAuth),
    openRouter: Boolean(process.env.OPENROUTER_API_KEY),
    openRouterSpeech: Boolean(process.env.OPENROUTER_API_KEY),
    openRouterModel: process.env.OPENROUTER_MODEL || "openrouter/free",
    textToSpeech: true,
    ttsProviders: ["OpenVoiceLabs Chatterbox Multilingual V3", "OpenVoiceLabs Qwen3-TTS 0.6B", "AI4Bharat IndicF5", "Svara TTS", "OpenRouter Free TTS"],
    ttsSpaces: {
      chatterbox: CHATTERBOX_SPACE,
      qwen: QWEN_SPACE
    },
    musicGeneration: {
      provider: "ACE-Step 1.5",
      space: ACE_STEP_SPACE,
      authMode: process.env.HF_TOKEN || process.env.HUGGINGFACEHUB_API_TOKEN ? "authenticated_hf_token" : "anonymous_public_space"
    },
    languageCount: Object.keys(LANGUAGE_NAMES).length
  }
}));

// Public diagnostics for the ACE-Step music Space. The backend connects anonymously.
app.get("/api/health/music-space", async (_req, res) => {
  try {
    const client = await getSpaceClient(ACE_STEP_SPACE);
    const api = await client.view_api();
    const endpoints = Object.keys({
      ...(api?.named_endpoints || {}),
      ...(api?.unnamed_endpoints || {})
    });
    const endpoint = endpoints.find((name) => name.toLowerCase().includes("generate_song"));
    const connected = Boolean(endpoint);
    return res.status(connected ? 200 : 503).json({
      status: connected ? "connected" : "not_ready",
      provider: "ACE-Step 1.5",
      space: ACE_STEP_SPACE,
      endpoint: endpoint || null,
      authMode: "anonymous_public_space"
    });
  } catch (error) {
    return res.status(503).json({
      status: "unavailable",
      provider: "ACE-Step 1.5",
      space: ACE_STEP_SPACE,
      authMode: "anonymous_public_space",
      message: String(error?.message || "The music Space is not reachable.").slice(0, 300)
    });
  }
});

// Public diagnostics for the two public Hugging Face Spaces. No HF token is used.
app.get("/api/health/tts-spaces", async (_req, res) => {
  const checks = await Promise.all([
    { provider: "chatterbox", id: CHATTERBOX_SPACE },
    { provider: "qwen", id: QWEN_SPACE }
  ].map(async (space) => {
    const host = space.id.toLowerCase().replace("/", "-") + ".hf.space";
    try {
      const upstream = await fetch("https://" + host + "/config", {
        signal: AbortSignal.timeout(12000)
      });
      const config = await upstream.json().catch(() => null);
      const connected = upstream.ok && Array.isArray(config?.components);
      return { provider: space.provider, space: space.id, connected, httpStatus: upstream.status };
    } catch {
      return { provider: space.provider, space: space.id, connected: false, httpStatus: 0 };
    }
  }));
  const connected = checks.every((item) => item.connected);
  res.status(connected ? 200 : 503).json({
    status: connected ? "connected" : "partial",
    authMode: "anonymous_public_space",
    spaces: checks
  });
});

// Live, read-only probe: verifies the Render secret authenticates with OpenRouter
// and that OpenRouter currently lists at least one free text-to-speech model.
app.get("/api/health/openrouter", async (_req, res) => {
  if (!process.env.OPENROUTER_API_KEY) return res.status(503).json({
    status: "not_configured",
    provider: "OpenRouter",
    connected: false
  });
  try {
    const upstream = await fetch("https://openrouter.ai/api/v1/models?output_modalities=speech", {
      headers: { Authorization: "Bearer " + process.env.OPENROUTER_API_KEY },
      signal: AbortSignal.timeout(15000)
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("OpenRouter health probe failed:", upstream.status);
      return res.status(upstream.status === 401 || upstream.status === 403 ? 503 : 502).json({
        status: "unavailable",
        provider: "OpenRouter",
        connected: false,
        reason: upstream.status === 401 || upstream.status === 403 ? "api_key_rejected" : "catalogue_unavailable"
      });
    }
    const freeSpeechModelCount = (payload?.data || []).filter((item) => {
      const architecture = item.architecture || {};
      const inputs = architecture.input_modalities || item.input_modalities || [];
      const outputs = architecture.output_modalities || item.output_modalities || [];
      const pricing = item.pricing || {};
      const hasPublishedPrices = pricing.prompt !== undefined && pricing.prompt !== null &&
        pricing.completion !== undefined && pricing.completion !== null;
      const allPricesZero = Object.values(pricing).every((value) => {
        if (value === null || value === undefined || value === "") return true;
        const amount = Number(value);
        return Number.isFinite(amount) && amount === 0;
      });
      return inputs.includes("text") && outputs.includes("speech") &&
        hasPublishedPrices && Number(pricing.prompt) === 0 &&
        Number(pricing.completion) === 0 && allPricesZero;
    }).length;
    res.set("Cache-Control", "no-store").json({
      status: "ok",
      provider: "OpenRouter",
      connected: true,
      authenticated: true,
      freeSpeechModelCount,
      checkedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("OpenRouter health probe error:", error.message);
    res.status(error.name === "TimeoutError" ? 504 : 502).json({
      status: "unavailable",
      provider: "OpenRouter",
      connected: false,
      reason: error.name === "TimeoutError" ? "probe_timeout" : "upstream_unreachable"
    });
  }
});


app.post("/api/v1/tts/demo", rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "demo_rate_limit", message: "The public voice preview limit has been reached. Please try again later." }
}), async (req, res) => {
  // Public homepage previews use fixed copy and a server-selected free OpenRouter speech model.
  // Caller-provided text, model IDs, voice IDs and API keys are never accepted.
  const sampleType = typeof req.body?.sample === "string" ? req.body.sample : "";
  const profile = typeof req.body?.profile === "string" ? req.body.profile : "maya";
  const language = typeof req.body?.language === "string" ? req.body.language.toLowerCase() : "en";
  const creativeProfiles = {
    maya: "Warm, natural storyteller. Friendly and emotionally present, with calm pacing.",
    james: "Measured, grounded delivery. Clear diction, confident and composed.",
    ananya: "Bright, inviting delivery. Light energy, natural rhythm and clear articulation.",
    leo: "Expressive, cinematic delivery. Dynamic emphasis while keeping the words natural."
  };
  const localizationSamples = {
    en: "Your story deserves to be heard everywhere.",
    ta: "உங்கள் கதை எல்லா இடங்களிலும் கேட்கப்பட வேண்டும்.",
    es: "Tu historia merece ser escuchada en todas partes."
  };
  let spokenText = "";
  let instructions = "";

  if (sampleType === "creative") {
    if (!Object.hasOwn(creativeProfiles, profile)) return res.status(400).json({
      error: "invalid_demo_profile", message: "Choose a published homepage voice preset."
    });
    spokenText = "The best stories don't just reach people. They make people feel something.";
    instructions = creativeProfiles[profile] + " Speak in natural English.";
  } else if (sampleType === "localization") {
    if (!Object.hasOwn(localizationSamples, language)) return res.status(400).json({
      error: "unsupported_demo_language", message: "Choose English, Tamil or Spanish for this homepage preview."
    });
    spokenText = localizationSamples[language];
    instructions = "Read the supplied script naturally in " + (LANGUAGE_NAMES[language] || language) +
      ". Preserve the exact words and script. Use a natural, conversational voice.";
  } else {
    return res.status(400).json({
      error: "invalid_demo_sample", message: "Choose a supported homepage preview."
    });
  }

  if (!process.env.OPENROUTER_API_KEY) return res.status(503).json({
    error: "provider_not_configured",
    message: "The OpenRouter speech service is not configured. Add OPENROUTER_API_KEY to the backend environment."
  });

  try {
    const catalog = await fetchOpenRouterSpeechCatalog();
    const preferredIds = ["fish-audio/s2.1-pro-free:free", "fish-audio/s3-pro:free"];
    const modelById = new Map((catalog.models || [])
      .filter((model) => model.isFree === true && model.pricingStatus === "free")
      .map((model) => [model.id, model]));
    const candidates = [
      ...preferredIds.map((id) => modelById.get(id)).filter(Boolean),
      ...(catalog.models || []).filter((model) =>
        model.isFree === true && model.pricingStatus === "free" && !preferredIds.includes(model.id)
      )
    ];
    if (!candidates.length) return res.status(503).json({
      error: "no_free_speech_model",
      message: "No verified free OpenRouter speech model is available right now."
    });

    let lastFailure = null;
    for (const model of candidates.slice(0, 3)) {
      const formats = Array.isArray(model.formats) && model.formats.length ? model.formats : ["mp3"];
      const responseFormat = formats.includes("mp3") ? "mp3" : formats[0];
      const payload = {
        model: model.id,
        input: spokenText,
        response_format: responseFormat
      };
      if (Array.isArray(model.voices) && model.voices.length) payload.voice = model.voices[0];
      if (model.supportsInstructions) payload.instructions = instructions;

      try {
        const upstream = await fetch("https://openrouter.ai/api/v1/audio/speech", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + process.env.OPENROUTER_API_KEY,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.APP_URL || "https://openvoicelabs.web.app",
            "X-Title": "OpenVoiceLabs"
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(90000)
        });

        if (!upstream.ok) {
          const data = await upstream.json().catch(() => ({}));
          const message = data?.error?.message || data?.message || "OpenRouter rejected the preview.";
          lastFailure = { status: upstream.status, message };
          console.warn("Homepage OpenRouter TTS model unavailable:", model.id, upstream.status);
          if (upstream.status === 401 || upstream.status === 403) break;
          continue;
        }

        const contentType = (upstream.headers.get("content-type") || "").split(";")[0].toLowerCase();
        if (!contentType.startsWith("audio/")) {
          lastFailure = { status: 502, message: "OpenRouter returned a non-audio response." };
          continue;
        }
        const audioBuffer = Buffer.from(await upstream.arrayBuffer());
        if (!audioBuffer.length || audioBuffer.length > 16 * 1024 * 1024) {
          lastFailure = { status: 502, message: "OpenRouter returned an empty or oversized audio file." };
          continue;
        }
        res.set({
          "Content-Type": contentType,
          "Content-Length": String(audioBuffer.length),
          "Content-Disposition": 'inline; filename="openvoicelabs-home-preview.' + responseFormat + '"',
          "Cache-Control": "no-store",
          "X-TTS-Provider": "openrouter",
          "X-TTS-Model": model.id,
          "X-TTS-Language": language
        });
        return res.status(200).send(audioBuffer);
      } catch (error) {
        lastFailure = { status: error?.name === "TimeoutError" ? 504 : 502, message: error?.message || "OpenRouter request failed." };
        console.warn("Homepage OpenRouter TTS request failed:", model.id, error?.name || "error");
        if (error?.name === "TimeoutError") continue;
      }
    }

    const status = lastFailure?.status === 429 ? 429 : lastFailure?.status === 504 ? 504
      : lastFailure?.status === 401 || lastFailure?.status === 403 ? 503 : 502;
    return res.status(status).json({
      error: "demo_provider_error",
      message: status === 429 ? "OpenRouter is busy. Try the preview again shortly."
        : status === 504 ? "The voice preview timed out. Try again with the same sample."
        : status === 503 ? "OpenRouter could not authenticate the speech request. Check the backend API key."
        : "The free OpenRouter voice models are temporarily unavailable. Please try again shortly."
    });
  } catch (error) {
    console.error("Homepage OpenRouter voice preview failed:", error?.message || error);
    return res.status(error?.name === "TimeoutError" ? 504 : 502).json({
      error: "demo_provider_error",
      message: error?.name === "TimeoutError"
        ? "The OpenRouter voice preview timed out. Please try again."
        : "The OpenRouter speech service is temporarily unavailable. Please try again shortly."
    });
  }
});

app.post("/api/v1/agents/demo", rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "agent_demo_rate_limit", message: "The public agent preview limit has been reached. Please try again later." }
}), async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message || message.length > 400) return res.status(400).json({
    error: "invalid_demo_message",
    message: "Enter a message between 1 and 400 characters."
  });
  if (!process.env.OPENROUTER_API_KEY) return res.status(503).json({
    error: "provider_not_configured",
    message: "The OpenRouter agent service is not configured. Add OPENROUTER_API_KEY to the backend environment."
  });

  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8).filter((item) =>
    item && ["user", "assistant"].includes(item.role) &&
    typeof item.content === "string" && item.content.trim()
  ).map((item) => ({
    role: item.role,
    content: item.content.trim().slice(0, 800)
  })) : [];

  try {
    const result = await requestFreeOpenRouterText([
      {
        role: "system",
        content: "You are the live OpenVoiceLabs homepage assistant. Speak like a thoughtful, friendly studio guide with a little personality. Help people explore voice creation, speech, localization, voice agents and the developer API. Keep replies concise, natural and useful for speech. Do not claim an unconnected feature works, do not promise results, and never ask for passwords, API keys or private information. Avoid markdown and lists unless the user asks."
      },
      ...history,
      { role: "user", content: message }
    ], { temperature: 0.68, maxTokens: 650 });
    return res.json({ reply: result.content, model: result.model });
  } catch (error) {
    console.error("Homepage OpenRouter agent demo failed:", error?.status || "", error?.message || error);
    return res.status(error?.status === 429 ? 429 : error?.status === 503 ? 503 : 502).json({
      error: "agent_demo_unavailable",
      message: error?.status === 429
        ? "The OpenRouter agent is busy. Please try again shortly."
        : "The OpenRouter agent is temporarily unavailable. Please try again shortly."
    });
  }
});

app.get("/api/v1/tts/catalog", requireFirebaseUser, (_req, res) => {
  res.json({
    defaultProvider: "auto",
    providers: [
      { id: "chatterbox", name: "Chatterbox Multilingual V3", languages: CHATTERBOX_LANGUAGES, referenceVoiceOptional: true, textLimitPerChunk: 900 },
      { id: "qwen", name: "Qwen3-TTS 0.6B CustomVoice", languages: Object.keys(QWEN_LANGUAGES), voices: ["Vivian","Serena","Uncle_Fu","Dylan","Eric","Ryan","Aiden","Ono_Anna","Sohee"], textLimitPerChunk: 1200, supportsInstructions: false },
      { id: "indicf5", name: "AI4Bharat IndicF5", languages: INDIC_LANGUAGES, referenceVoiceRequired: true, referenceTranscriptRequired: true },
      { id: "svara", name: "Svara TTS", languages: Object.keys(SVARA_LANGUAGES), voices: ["Male","Female"], emotionTags: ["neutral","formal","chat","clear","happy","surprise","sad","fear","anger","disgust"] }
    ],
    languages: Object.entries(LANGUAGE_NAMES).map(([code, name]) => ({
      code, name,
      providers: [
        ...(CHATTERBOX_LANGUAGES.includes(code) ? ["chatterbox"] : []),
        ...(Object.hasOwn(QWEN_LANGUAGES, code) ? ["qwen"] : []),
        ...(INDIC_LANGUAGES.includes(code) ? ["indicf5"] : []),
        ...(Object.hasOwn(SVARA_LANGUAGES, code) ? ["svara"] : [])
      ]
    }))
  });
});

app.get("/api/v1/tts/openrouter-models", requireFirebaseUser, async (_req, res) => {
  try {
    const catalog = await fetchOpenRouterSpeechCatalog();
    res.set("Cache-Control", "private, max-age=300");
    res.json({ provider: "OpenRouter", fetchedAt: catalog.fetchedAt, models: catalog.models });
  } catch (error) {
    console.error("OpenRouter TTS catalogue failed:", error.message);
    res.status(502).json({
      error: "openrouter_catalog_unavailable",
      message: "OpenRouter speech models could not be loaded right now. Please refresh and try again."
    });
  }
});

app.post("/api/v1/tts/auto-tag", requireFirebaseUser, rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 12,
  standardHeaders: "draft-7",
  legacyHeaders: false
}), async (req, res) => {
  const sourceText = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const language = typeof req.body?.language === "string" ? req.body.language.slice(0, 60) : "auto-detect";
  const mode = ["subtle", "balanced", "expressive"].includes(req.body?.mode) ? req.body.mode : "balanced";
  if (!sourceText || sourceText.length > 5000) return res.status(400).json({
    error: "invalid_text",
    message: "Enter a script between 1 and 5000 characters."
  });

  const intensity = {
    subtle: "Use only a few restrained cues where they clearly improve the performance.",
    balanced: "Add a natural amount of useful delivery and emotion cues.",
    expressive: "Use richer emotional and non-verbal cues, but keep every cue purposeful."
  }[mode];

  try {
    const completion = await requestFreeOpenRouterText([
      {
        role: "system",
        content: "You are an expert spoken-performance editor for a text-to-speech studio. Add concise inline square-bracket performance cues to the user's exact script. Preserve every original spoken word, sentence, punctuation mark, paragraph order and language. Never summarize, rewrite, translate, add dialogue, add speaker labels, add facts or add explanations. Useful cues include [confident], [softly], [whispering], [excited], [laughs], [sighs], [pause], [sad] and [curious]. Keep cues short and natural; do not place a cue on every sentence. Return only the annotated script, without markdown fences."
      },
      {
        role: "user",
        content: "Script language: " + language + ". " + intensity + "\n\nKeep this script's language unchanged.\n\nScript:\n" + sourceText
      }
    ], { temperature: 0.35, maxTokens: 2200 });

    const taggedText = completion.content
      .replace(/^```(?:text)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    if (!taggedText || taggedText.length > 6500) return res.status(502).json({
      error: "auto_tag_invalid_response",
      message: "Auto-tag could not prepare a usable version. Please try again."
    });
    return res.json({ taggedText, model: completion.model });
  } catch (error) {
    console.error("Auto-tag service failed:", error?.message || error);
    const status = [429, 503, 504].includes(error?.status) ? error.status : 502;
    return res.status(status).json({
      error: "auto_tag_unavailable",
      message: status === 429
        ? "The writing assistant is busy. Please try again shortly."
        : status === 503
          ? "The writing assistant is temporarily unavailable. Please try again."
          : status === 504
            ? "The writing assistant took too long to respond. Please try again."
            : "We couldn't add expression cues just now. Please try again."
    });
  }
});

const TTS_PROMPT_PRESETS = {
  command: {
    title: "Command the room",
    direction: "Write a confident, decisive short speech that takes control of a room and motivates people to act. Give it a strong opening, clear momentum and a memorable closing."
  },
  betrayal: {
    title: "Feel the betrayal",
    direction: "Write an emotionally honest dramatic monologue about discovering a deep betrayal. Build from restraint to a clear emotional turning point without melodrama."
  },
  laugh: {
    title: "Laugh uncontrollably",
    direction: "Write a lively, clever comedy bit with a surprising setup, escalating mishaps and a satisfying punchline. Make it sound natural when spoken aloud."
  },
  predicament: {
    title: "Direct a predicament",
    direction: "Write a tense, cinematic scene where the speaker must make a difficult decision under pressure. Use short, speakable sentences and a decisive ending."
  },
  mystery: {
    title: "Narrate a mystery",
    direction: "Write an atmospheric mystery narration with vivid but concise details, a gradual reveal and a final intriguing twist."
  },
  overlap: {
    title: "Overlap speech",
    direction: "Create a natural two-person dialogue with two clearly different personalities. Speaker 1 is urgent and impulsive; Speaker 2 is calm and analytical. Make their lines react to one another and include a brief interruption or overlap."
  }
};

app.post("/api/v1/tts/prompt", requireFirebaseUser, rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 24,
  standardHeaders: "draft-7",
  legacyHeaders: false
}), async (req, res) => {
  const presetId = typeof req.body?.preset === "string" ? req.body.preset : "";
  const preset = TTS_PROMPT_PRESETS[presetId];
  const referenceText = typeof req.body?.referenceText === "string"
    ? req.body.referenceText.trim().slice(0, 2400) : "";
  const languageHint = typeof req.body?.languageHint === "string"
    ? req.body.languageHint.trim().slice(0, 80) : "";
  if (!preset) return res.status(400).json({
    error: "invalid_prompt_preset",
    message: "Choose one of the available script prompts."
  });

  const languageDirection = languageHint
    ? "Write in " + languageHint + "."
    : referenceText
      ? "Detect the language of the reference script and write in that same language. Do not translate it."
      : "Write in natural English.";
  const overlap = presetId === "overlap";
  const outputShape = overlap
    ? 'Return exactly this JSON shape: {"speakers":[{"speaker":1,"text":"...","style":"energetic"},{"speaker":2,"text":"...","style":"professional"}]}. Include exactly two useful spoken turns.'
    : 'Return exactly this JSON shape: {"script":"...","style":"natural"}.';

  try {
    const completion = await requestFreeOpenRouterText([
      {
        role: "system",
        content: "You write original, natural scripts for a premium text-to-speech studio. Create a fresh script for the requested creative direction; do not return a template, analysis, markdown or explanations. Make every result noticeably different in wording and scenario. Keep the script concise (roughly 55–100 spoken words), clear when read aloud, and suitable for expressive TTS. Add only a few purposeful square-bracket delivery cues such as [confident], [softly], [pause] or [laughs]. Do not include narration that describes the UI or AI. " + languageDirection + " " + outputShape
      },
      {
        role: "user",
        content: "Creative card: " + preset.title + "\nDirection: " + preset.direction +
          (referenceText ? "\n\nUse this text only to identify the desired language and optional topic context; create a new script, not a rewrite of it:\n" + referenceText : "")
      }
    ], { temperature: 0.88, maxTokens: overlap ? 1600 : 1100 });

    const raw = completion.content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    const firstBrace = raw.indexOf("{");
    const lastBrace = raw.lastIndexOf("}");
    let parsed = null;
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try { parsed = JSON.parse(raw.slice(firstBrace, lastBrace + 1)); } catch (_) {}
    }

    if (overlap) {
      let speakers = Array.isArray(parsed?.speakers) ? parsed.speakers : [];
      if (speakers.length < 2) {
        const first = raw.match(/Speaker\s*1\s*:\s*([\s\S]*?)(?=Speaker\s*2\s*:|$)/i)?.[1]?.trim();
        const second = raw.match(/Speaker\s*2\s*:\s*([\s\S]*?)$/i)?.[1]?.trim();
        if (first && second) speakers = [{ speaker: 1, text: first, style: "energetic" }, { speaker: 2, text: second, style: "professional" }];
      }
      const turns = speakers.slice(0, 2).map((turn, index) => ({
        speaker: index + 1,
        text: typeof turn?.text === "string" ? turn.text.trim().slice(0, 1800) : "",
        style: ["natural", "warm", "professional", "bright", "cinematic", "energetic", "gentle", "dramatic"].includes(turn?.style)
          ? turn.style : (index === 0 ? "energetic" : "professional")
      }));
      if (turns.length !== 2 || turns.some((turn) => turn.text.length < 8)) {
        return res.status(502).json({
          error: "prompt_invalid_response",
          message: "The AI could not prepare two complete speaker lines. Please try again."
        });
      }
      return res.json({ turns, model: completion.model });
    }

    const script = typeof parsed?.script === "string" ? parsed.script.trim() : raw;
    if (script.length < 12 || script.length > 1800 || /^(here(?:'s| is)|sure[,!])/i.test(script)) {
      return res.status(502).json({
        error: "prompt_invalid_response",
        message: "The AI could not prepare a clean script. Please try this prompt again."
      });
    }
    return res.json({ script, model: completion.model });
  } catch (error) {
    console.error("TTS prompt generation failed:", error?.message || error);
    const status = [429, 503, 504].includes(error?.status) ? error.status : 502;
    return res.status(status).json({
      error: "prompt_generation_unavailable",
      message: status === 429
        ? "The script writer is busy. Please try again shortly."
        : status === 503
          ? "The script writer is temporarily unavailable. Please try again."
          : status === 504
            ? "The script writer took too long to respond. Please try again."
            : "We couldn't write your script just now. Please try again."
    });
  }
});

app.get("/api/v1/agents/models", requireFirebaseUser, async (_req, res) => {
  try {
    const catalog = await fetchOpenRouterChatCatalog();
    res.set("Cache-Control", "private, max-age=300");
    res.json({
      provider: "OpenRouter",
      defaultModel: "openrouter/free",
      fetchedAt: catalog.fetchedAt,
      models: catalog.models
    });
  } catch (error) {
    console.error("OpenRouter chat model catalogue failed:", error.message);
    res.status(502).json({
      error: "openrouter_chat_catalog_unavailable",
      message: "Free OpenRouter chat models could not be loaded. The automatic free route remains available."
    });
  }
});

app.post("/api/v1/agents/session", requireFirebaseUser, (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim().slice(0, 80) : "OpenVoice assistant";
  const instructions = typeof req.body?.instructions === "string" ? req.body.instructions.trim().slice(0, 4000) : "";
  const greeting = typeof req.body?.greeting === "string" ? req.body.greeting.trim().slice(0, 500) : "Hello! How can I help you?";
  res.status(201).json({
    sessionId: crypto.randomUUID(),
    agent: { name, greeting, instructions },
    userId: req.user.uid,
    mode: "openrouter-chat-and-tts",
    message: "OpenRouter text responses and hosted speech generation are available. Live streaming microphone transport is separate."
  });
});

app.post("/api/v1/agents/chat", requireFirebaseUser, async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message || message.length > 4000) return res.status(400).json({
    error: "invalid_message", message: "Enter a message between 1 and 4000 characters."
  });
  if (!process.env.OPENROUTER_API_KEY) return res.status(503).json({
    error: "provider_not_configured", message: "Add OPENROUTER_API_KEY in Render environment settings."
  });
  const agent = req.body?.agent && typeof req.body.agent === "object" ? req.body.agent : {};
  const instructions = typeof agent.instructions === "string" ? agent.instructions.slice(0, 4000) : "";
  const language = typeof req.body?.language === "string" ? req.body.language.slice(0, 40) : "";
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-20).filter((item) =>
    item && ["user","assistant"].includes(item.role) && typeof item.content === "string"
  ).map((item) => ({ role: item.role, content: item.content.slice(0, 4000) })) : [];
  const requestedModel = typeof req.body?.model === "string" ? req.body.model.trim() : "";
  let model = "openrouter/free";
  if (requestedModel && requestedModel !== "openrouter/free") {
    try {
      const catalog = await fetchOpenRouterChatCatalog();
      if (!catalog.models.some((item) => item.id === requestedModel)) return res.status(400).json({
        error: "unsupported_chat_model",
        message: "Choose a currently available free OpenRouter chat model from the Models section."
      });
      model = requestedModel;
    } catch (error) {
      console.error("OpenRouter chat model validation failed:", error.message);
      return res.status(502).json({
        error: "chat_model_catalog_unavailable",
        message: "The free model list is temporarily unavailable. Choose Auto · OpenRouter free routing and try again."
      });
    }
  }
  const system = [
    instructions || "You are OpenVoiceLabs, a helpful, friendly and concise conversational voice assistant.",
    "Respond in natural spoken language. Avoid markdown tables, excessive formatting and long lists unless requested.",
    language ? "Speak and write in " + language + " unless the user requests another language." : "",
    "Never claim to have performed an action you cannot actually perform."
  ].filter(Boolean).join("\n\n");
  try {
    const chatMessages = [
      { role: "system", content: system },
      ...history,
      { role: "user", content: message }
    ];
    const requestModel = async (modelId) => {
      const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + process.env.OPENROUTER_API_KEY,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.APP_URL || "https://openvoicelabs.web.app",
          "X-Title": "OpenVoiceLabs"
        },
        body: JSON.stringify({
          model: modelId,
          messages: chatMessages,
          temperature: 0.7,
          max_tokens: 900
        }),
        signal: AbortSignal.timeout(45_000)
      });
      return { upstream, data: await upstream.json().catch(() => ({})) };
    };

    let usedModel = model;
    let result = await requestModel(usedModel);
    if (!result.upstream.ok && [429, 502, 503, 504].includes(result.upstream.status)) {
      // Retry once through a different verified-free route instead of returning
      // a generic "server busy" error while another free route is available.
      let fallbackModel = model === "openrouter/free" ? "" : "openrouter/free";
      if (!fallbackModel) {
        try {
          const catalog = await fetchOpenRouterChatCatalog();
          fallbackModel = catalog.models.find((item) =>
            item.isFree === true && item.id && item.id !== model
          )?.id || "";
        } catch (catalogError) {
          console.warn("OpenRouter chat fallback catalogue unavailable:", catalogError.message);
        }
      }
      if (fallbackModel && fallbackModel !== usedModel) {
        console.warn("Retrying OpenRouter chat with a free fallback model:", fallbackModel);
        usedModel = fallbackModel;
        result = await requestModel(usedModel);
      }
    }

    if (!result.upstream.ok) {
      const status = result.upstream.status;
      const detail = result.data?.error?.message || result.data?.message || "unknown provider error";
      console.error("OpenRouter chat request failed:", status, usedModel, String(detail).slice(0, 300));
      return res.status(status === 429 ? 429 : status === 402 ? 402 : status === 401 || status === 403 ? 503 : 502).json({
        error: status === 429 ? "llm_provider_rate_limited" : "llm_provider_error",
        message: status === 429
          ? "OpenRouter's free chat providers have reached their current request limit. The backend is connected; retry after the provider limit resets."
          : status === 402
            ? "OpenRouter reports that this account needs available credits for the selected model."
            : status === 401 || status === 403
              ? "OpenRouter rejected the server API key. Check OPENROUTER_API_KEY in Render."
              : "OpenRouter could not complete this response after trying a free fallback. Please retry shortly."
      });
    }

    const reply = result.data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) return res.status(502).json({
      error: "empty_provider_response", message: "The AI provider returned an empty response."
    });
    res.json({
      reply: reply.trim(),
      model: result.data.model || usedModel,
      usage: result.data.usage || null,
      selectedModel: usedModel
    });
  } catch (error) {
    console.error("Agent chat error:", error.message);
    res.status(error.name === "TimeoutError" ? 504 : 502).json({
      error: "upstream_unavailable",
      message: error.name === "TimeoutError"
        ? "The AI response timed out after the free-route retry. Please try again."
        : "Could not reach OpenRouter after the free-route retry."
    });
  }
});

async function getSpaceClient(space) {
  if (!spaceClients.has(space)) {
    // Prefer an owner-configured Hugging Face token when present. This avoids
    // relying on the shared anonymous ZeroGPU allowance for this Space.
    // Keep HF_TOKEN only on the Render backend; never expose it to the browser.
    const hfToken = String(process.env.HF_TOKEN || process.env.HUGGINGFACEHUB_API_TOKEN || "").trim();
    const promise = hfToken
      ? Client.connect(space, { hf_token: hfToken })
      : Client.connect(space);
    spaceClients.set(space, promise);
  }
  try { return await spaceClients.get(space); }
  catch (error) { spaceClients.delete(space); spaceEndpoints.delete(space); throw error; }
}

async function getSpaceEndpoint(space, preferredName) {
  if (spaceEndpoints.has(space)) return spaceEndpoints.get(space);
  const client = await getSpaceClient(space);
  const api = await client.view_api();
  const endpoints = Object.entries({ ...(api?.named_endpoints || {}), ...(api?.unnamed_endpoints || {}) });
  const preferred = endpoints.find(([name]) => name.toLowerCase().includes(preferredName.toLowerCase()));
  const selected = preferred || endpoints[0];
  if (!selected) throw new Error("The configured speech model has no callable Gradio endpoint.");
  const endpoint = selected[0].startsWith("/") ? selected[0] : "/" + selected[0];
  spaceEndpoints.set(space, endpoint);
  return endpoint;
}

function splitText(text, maxChars) {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const chunks = [];
  let current = "";
  for (const originalWord of words) {
    const pieces = originalWord.length > maxChars
      ? originalWord.match(new RegExp(".{1," + maxChars + "}", "g")) || [originalWord]
      : [originalWord];
    for (const word of pieces) {
      if (!current) { current = word; continue; }
      if ((current + " " + word).length <= maxChars) { current += " " + word; continue; }
      chunks.push(current);
      current = word;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function findFileData(value, depth = 0) {
  if (!value || depth > 5) return null;
  if (Array.isArray(value)) {
    for (const item of value) { const found = findFileData(item, depth + 1); if (found) return found; }
    return null;
  }
  if (typeof value === "object") {
    if (typeof value.url === "string" || typeof value.path === "string") return value;
    for (const item of Object.values(value)) { const found = findFileData(item, depth + 1); if (found) return found; }
  }
  return null;
}

async function downloadGradioAudio(space, prediction) {
  const file = findFileData(prediction?.data);
  if (!file) throw new Error("The speech model did not return an audio file.");
  const location = file.url || file.path;
  const base = "https://" + space.replace("/", "-") + ".hf.space";
  const url = /^https?:\/\//i.test(location) ? location : new URL(location, base).toString();
  const response = await fetch(url, { signal: AbortSignal.timeout(90_000) });
  if (!response.ok) throw new Error("The speech model audio could not be downloaded.");
  const buffer = Buffer.from(await response.arrayBuffer());
  if (!buffer.length || buffer.length > 30 * 1024 * 1024) throw new Error("The speech model returned an invalid or oversized audio file.");
  return buffer;
}

function parseWav(buffer) {
  if (buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WAVE") return null;
  let offset = 12, format = null, audio = null;
  while (offset + 8 <= buffer.length) {
    const id = buffer.toString("ascii", offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const start = offset + 8;
    if (start + size > buffer.length) return null;
    if (id === "fmt ") format = buffer.subarray(start, start + size);
    if (id === "data") audio = buffer.subarray(start, start + size);
    offset = start + size + (size % 2);
  }
  return format && audio ? { format, audio } : null;
}

function joinWavBuffers(buffers) {
  if (buffers.length === 1) return buffers[0];
  const parts = buffers.map(parseWav);
  if (parts.some((part) => !part)) throw new Error("The model returned audio that cannot be combined safely. Shorten the script and try again.");
  const format = parts[0].format;
  if (parts.some((part) => !part.format.equals(format))) throw new Error("The model changed audio format between segments. Please try a shorter script.");
  const audio = Buffer.concat(parts.map((part) => part.audio));
  const header = Buffer.alloc(12 + 8 + format.length + 8);
  header.write("RIFF", 0); header.writeUInt32LE(header.length + audio.length - 8, 4);
  header.write("WAVE", 8); header.write("fmt ", 12); header.writeUInt32LE(format.length, 16);
  format.copy(header, 20);
  const dataHeader = 20 + format.length;
  header.write("data", dataHeader); header.writeUInt32LE(audio.length, dataHeader + 4);
  return Buffer.concat([header, audio]);
}

app.post("/api/v1/tts/generate", requireFirebaseUser, async (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const rawTurns = Array.isArray(req.body?.turns) ? req.body.turns : [];
  if (rawTurns.length > 5) return res.status(400).json({
    error: "too_many_speakers",
    message: "A dialogue can contain up to five speaker turns."
  });
  if (rawTurns.some(turn => !turn || typeof turn.text !== "string" || !turn.text.trim())) {
    return res.status(400).json({
      error: "invalid_dialogue_turn",
      message: "Each speaker turn must contain text before generating speech."
    });
  }
  const requestedTurns = rawTurns.map(turn => ({
    text: turn.text.trim(),
    instructions: typeof turn.instructions === "string" ? turn.instructions.trim().slice(0, 1200) : ""
  }));
  const textToValidate = requestedTurns.length
    ? requestedTurns.map(turn => turn.text).join("\n\n")
    : text;
  const languageInput = typeof req.body?.language === "string" ? req.body.language.trim() : "auto";
  const normalizedLanguage = languageInput.toLowerCase() === "en-in" ? "en-IN" : languageInput.toLowerCase();
  const language = normalizedLanguage === "auto" ? detectTtsLanguageCode(textToValidate) : normalizedLanguage;
  const requestedProvider = typeof req.body?.provider === "string" ? req.body.provider.toLowerCase() : "auto";
  const gender = req.body?.gender === "Male" ? "Male" : "Female";
  const emotion = typeof req.body?.emotion === "string" ? req.body.emotion.toLowerCase() : "neutral";
  const exaggeration = req.body?.exaggeration === undefined ? 0.5 : Number(req.body.exaggeration);
  const temperature = req.body?.temperature === undefined ? 0.8 : Number(req.body.temperature);
  const pace = req.body?.pace === undefined ? 0.5 : Number(req.body.pace);
  const seed = req.body?.seed === undefined ? 0 : Number(req.body.seed);
  if (!textToValidate || textToValidate.length > 5000) return res.status(400).json({
    error: "invalid_text", message: "Enter dialogue between 1 and 5000 characters."
  });
  if (requestedProvider === "openrouter") {
    if (!process.env.OPENROUTER_API_KEY) return res.status(503).json({
      error: "provider_not_configured", message: "Add OPENROUTER_API_KEY in Render environment settings."
    });

    try {
      // Use the exact free model selected by the frontend. The catalogue itself
      // always includes the two verified-free fallback models during API outages.
      const catalog = await fetchOpenRouterSpeechCatalog();
      const availableModels = (catalog.models || [])
        .filter((item) => item && item.isFree === true && item.pricingStatus === "free");
      const requestedModelId = typeof req.body?.model === "string" ? req.body.model.trim() : "";
      const modelId = requestedModelId || "fish-audio/s3-pro:free";
      const selectedModel = availableModels.find((item) => item.id === modelId);
      if (!selectedModel) return res.status(400).json({
        error: "unknown_speech_model",
        message: "Choose a speech model listed as free in the OpenRouter model library."
      });

      // If one free provider is rate-limited or temporarily unavailable, make
      // one bounded attempt with another model whose published price is still $0.
      const candidates = [
        selectedModel,
        ...availableModels.filter((item) => item.id !== selectedModel.id)
      ].slice(0, 2);
      let lastFailure = null;

      for (const candidate of candidates) {
        const availableVoices = Array.isArray(candidate.voices) ? candidate.voices : [];
        const requestedVoice = typeof req.body?.voice === "string" ? req.body.voice.trim() : "";
        if (availableVoices.length && requestedVoice && !availableVoices.includes(requestedVoice)) {
          if (candidate.id === selectedModel.id) return res.status(400).json({
            error: "unsupported_voice",
            message: "Choose a voice listed for the selected speech model."
          });
        }
        const voice = availableVoices.length
          ? (candidate.id === selectedModel.id && requestedVoice ? requestedVoice : availableVoices[0])
          : "";
        const formats = Array.isArray(candidate.formats) && candidate.formats.length
          ? candidate.formats : ["mp3"];
        const requestedFormat = typeof req.body?.responseFormat === "string"
          ? req.body.responseFormat.toLowerCase() : "";
        const responseFormat = formats.includes(requestedFormat)
          ? requestedFormat : (formats.includes("mp3") ? "mp3" : formats[0]);
        const speechPayload = {
          model: candidate.id,
          input: requestedTurns.length > 1
            ? requestedTurns.map((turn) => ({
                text: turn.text,
                ...(turn.instructions && candidate.supportsInstructions ? { instructions: turn.instructions } : {})
              }))
            : requestedTurns.length === 1 ? requestedTurns[0].text : text,
          response_format: responseFormat
        };
        if (voice) speechPayload.voice = voice;
        if (candidate.speedRange && req.body?.speed !== undefined) {
          const speed = Number(req.body.speed);
          if (!Number.isFinite(speed) || speed < candidate.speedRange.min || speed > candidate.speedRange.max) {
            if (candidate.id === selectedModel.id) return res.status(400).json({
              error: "invalid_speech_speed",
              message: "The speed is outside this model's supported range."
            });
          } else {
            speechPayload.speed = speed;
          }
        }
        if (candidate.supportsInstructions && typeof req.body?.instructions === "string") {
          speechPayload.instructions = req.body.instructions.trim().slice(0, 1200);
        }

        try {
          const upstream = await fetch("https://openrouter.ai/api/v1/audio/speech", {
            method: "POST",
            headers: {
              Authorization: "Bearer " + process.env.OPENROUTER_API_KEY,
              "Content-Type": "application/json",
              "HTTP-Referer": process.env.APP_URL || "https://openvoicelabs.web.app",
              "X-Title": "OpenVoiceLabs"
            },
            body: JSON.stringify(speechPayload),
            signal: AbortSignal.timeout(90000)
          });

          if (!upstream.ok) {
            const data = await upstream.json().catch(() => ({}));
            const detail = data?.error?.message || data?.message || "unknown provider error";
            lastFailure = { status: upstream.status, detail, retryAfter: upstream.headers.get("retry-after") || "" };
            console.error("OpenRouter TTS request failed:", upstream.status, candidate.id, String(detail).slice(0, 300));

            if ([429, 502, 503, 504].includes(upstream.status) && candidate !== candidates[candidates.length - 1]) {
              continue;
            }
            break;
          }

          const contentType = (upstream.headers.get("content-type") || "").split(";")[0].toLowerCase();
          if (!contentType.startsWith("audio/")) {
            lastFailure = { status: 502, detail: "The provider did not return an audio file." };
            if (candidate !== candidates[candidates.length - 1]) continue;
            break;
          }
          const audioBuffer = Buffer.from(await upstream.arrayBuffer());
          if (!audioBuffer.length || audioBuffer.length > 32 * 1024 * 1024) {
            lastFailure = { status: 502, detail: "The provider returned an empty or oversized audio file." };
            if (candidate !== candidates[candidates.length - 1]) continue;
            break;
          }

          const extension = responseFormat === "mp3" ? "mp3" : responseFormat === "wav" ? "wav" : responseFormat;
          res.set({
            "Content-Type": contentType,
            "Content-Length": String(audioBuffer.length),
            "Content-Disposition": 'inline; filename="openvoicelabs-speech.' + extension + '"',
            "Cache-Control": "no-store",
            "X-TTS-Provider": "openrouter",
            "X-TTS-Model": candidate.id,
            "X-TTS-Generation-Id": upstream.headers.get("x-generation-id") || ""
          });
          return res.status(200).send(audioBuffer);
        } catch (error) {
          lastFailure = error;
          console.warn("OpenRouter TTS connection attempt failed:", candidate.id, error?.message || error);
          if (candidate !== candidates[candidates.length - 1]) continue;
          break;
        }
      }

      const status = [401, 403].includes(lastFailure?.status) ? 503
        : lastFailure?.status === 429 ? 429
          : lastFailure?.status === 402 ? 402
            : lastFailure?.status === 400 ? 400
              : lastFailure?.status === 503 ? 503
                : lastFailure?.name === "TimeoutError" ? 504
                  : 502;
      if (lastFailure?.retryAfter) res.set("Retry-After", lastFailure.retryAfter);
      return res.status(status).json({
        error: status === 429 ? "openrouter_tts_rate_limited"
          : status === 503 ? "openrouter_tts_configuration_or_service_error"
            : "openrouter_tts_unavailable",
        message: status === 429
          ? "OpenRouter's free speech provider has reached its current request limit. The app is connected; retry after the provider limit resets."
          : status === 402
            ? "OpenRouter reports that this account needs available credits for the selected speech model."
            : status === 400
              ? "OpenRouter rejected the selected model settings. Refresh the free speech catalogue and try again."
              : [401, 403].includes(lastFailure?.status)
                ? "OpenRouter rejected the server API key. Check OPENROUTER_API_KEY in Render environment settings."
                : status === 503
                  ? "OpenRouter's speech provider is temporarily unavailable, including after the free fallback attempt."
                  : status === 504
                    ? "OpenRouter speech generation timed out after trying the available free fallback."
                    : "OpenRouter speech is temporarily unavailable. The backend tried the selected model and a free fallback; please retry shortly."
      });
    } catch (error) {
      console.error("OpenRouter TTS error:", error.message);
      return res.status(error.name === "TimeoutError" ? 504 : 502).json({
        error: "openrouter_tts_unavailable",
        message: error.name === "TimeoutError"
          ? "OpenRouter speech generation timed out. Please retry with a shorter script."
          : "The OpenRouter speech service could not be reached. Check the Render server logs for the upstream response."
      });
    }
  }
  if (!LANGUAGE_NAMES[language]) return res.status(400).json({
    error: "unsupported_language", message: "Choose a language supported by the connected speech models."
  });
  let provider = requestedProvider;
  if (provider === "auto") provider = Object.hasOwn(SVARA_LANGUAGES, language) ? "svara" : (CHATTERBOX_LANGUAGES.includes(language) ? "chatterbox" : "indicf5");
  if (!["chatterbox","indicf5","svara","qwen"].includes(provider)) return res.status(400).json({
    error: "unsupported_provider", message: "Choose Auto, Chatterbox Multilingual V3, Qwen3-TTS, AI4Bharat IndicF5 or Svara TTS."
  });
  if (provider === "qwen" && !Object.hasOwn(QWEN_LANGUAGES, language)) return res.status(400).json({
    error: "language_provider_mismatch", message: "Qwen3-TTS supports Chinese, English, Japanese, Korean, German, French, Russian, Portuguese, Spanish and Italian."
  });
  if (provider === "chatterbox" && !CHATTERBOX_LANGUAGES.includes(language)) return res.status(400).json({
    error: "language_provider_mismatch", message: "That language is not available in Chatterbox. Choose Auto or AI4Bharat IndicF5."
  });
  if (provider === "indicf5" && !INDIC_LANGUAGES.includes(language)) return res.status(400).json({
    error: "language_provider_mismatch", message: "IndicF5 supports 11 Indian languages."
  });
  if (provider === "svara" && !Object.hasOwn(SVARA_LANGUAGES, language)) return res.status(400).json({
    error: "language_provider_mismatch", message: "Svara does not support this language option."
  });
  if (!["neutral","formal","chat","clear","happy","surprise","sad","fear","anger","disgust"].includes(emotion)) return res.status(400).json({
    error: "invalid_emotion", message: "Choose a supported Svara emotion style."
  });
  if (![exaggeration,temperature,pace,seed].every(Number.isFinite) || exaggeration < 0.25 || exaggeration > 2 || temperature < 0.05 || temperature > 5 || pace < 0.2 || pace > 1 || seed < 0 || seed > 2147483647) {
    return res.status(400).json({ error: "invalid_voice_settings", message: "Check the voice expression, pace, temperature and seed settings." });
  }
  const referenceBase64 = typeof req.body?.referenceAudioBase64 === "string" ? req.body.referenceAudioBase64 : "";
  const referenceText = typeof req.body?.referenceText === "string" ? req.body.referenceText.trim().slice(0, 1200) : "";
  let referenceBuffer = null;
  if (referenceBase64) {
    try { referenceBuffer = Buffer.from(referenceBase64.replace(/^data:.*?;base64,/, ""), "base64"); }
    catch (_) { return res.status(400).json({ error: "invalid_reference_audio", message: "The voice sample could not be read." }); }
    if (!referenceBuffer.length || referenceBuffer.length > 4 * 1024 * 1024) return res.status(400).json({
      error: "invalid_reference_audio", message: "Use a voice sample smaller than 4 MB."
    });
  }
  const voiceConsent = req.body?.voiceConsent === true;
  if (provider === "svara" && referenceBuffer) return res.status(400).json({
    error: "reference_voice_not_supported",
    message: "Svara uses its built-in Male/Female voice styles. Choose Chatterbox or IndicF5 for a permitted reference recording."
  });
  if (referenceBuffer && !voiceConsent) return res.status(400).json({
    error: "voice_permission_required",
    message: "Confirm that you own this voice recording or have explicit permission to use it."
  });
  if (provider === "indicf5" && (!referenceBuffer || referenceText.length < 5)) return res.status(400).json({
    error: "indic_reference_required",
    message: "IndicF5 needs a short voice recording and the exact words spoken in that recording. Upload a sample you own or have permission to use, confirm permission and enter its transcript."
  });

  try {
    const generationText = requestedTurns.length ? requestedTurns.map(turn => turn.text).join("\n\n") : text;
    const space = provider === "qwen" ? QWEN_SPACE : (provider === "indicf5" ? INDICF5_SPACE : (provider === "svara" ? SVARA_SPACE : CHATTERBOX_SPACE));
    const endpointName = provider === "qwen" ? "generate_qwen" : (provider === "indicf5" ? "synthesize_speech" : (provider === "svara" ? "generate_speech" : "generate_tts_audio"));
    const client = await getSpaceClient(space);
    const endpoint = await getSpaceEndpoint(space, endpointName);
    const refFile = referenceBuffer ? handle_file(referenceBuffer) : null;
    const chunks = splitText(generationText, provider === "qwen" ? 1200 : (provider === "indicf5" ? 420 : (provider === "svara" ? 240 : 900)));
    const audioBuffers = [];
    for (const chunk of chunks) {
      let prediction;
      if (provider === "indicf5") {
        prediction = await client.predict(endpoint, [chunk, refFile, referenceText]);
      } else if (provider === "svara") {
        const styledText = emotion === "neutral" ? chunk : chunk + " <" + emotion + ">";
        const SvaraTemp = Math.max(0.3, Math.min(1.2, temperature));
        prediction = await client.predict(endpoint, [SVARA_LANGUAGES[language], gender, styledText, SvaraTemp, pace, 1.1, 2048]);
      } else if (provider === "qwen") {
        const speaker = typeof req.body?.voice === "string" ? req.body.voice : "Ryan";
        const instruction = typeof req.body?.instructions === "string" ? req.body.instructions.slice(0, 500) : (typeof req.body?.instruction === "string" ? req.body.instruction.slice(0, 500) : "");
        prediction = await client.predict(endpoint, [chunk, QWEN_LANGUAGES[language], speaker, instruction]);
      } else {
        prediction = await client.predict(endpoint, [chunk, language, refFile, exaggeration, temperature, seed, pace]);
      }
      audioBuffers.push(await downloadGradioAudio(space, prediction));
    }
    const audioBuffer = joinWavBuffers(audioBuffers);
    res.set({
      "Content-Type": "audio/wav",
      "Content-Length": String(audioBuffer.length),
      "Content-Disposition": 'inline; filename="openvoicelabs-speech.wav"',
      "Cache-Control": "no-store",
      "X-TTS-Provider": provider,
      "X-TTS-Language": language
    });
    return res.status(200).send(audioBuffer);
  } catch (error) {
    const detail = String(error?.message || "");
    console.error("TTS generation failed:", provider, detail);
    const timedOut = error?.name === "TimeoutError" || /timeout/i.test(detail);
    const quotaLimited = /zerogpu.*(limit|quota)|exceeded.*(zerogpu|gpu).*(limit|quota)|gpu.*quota/i.test(detail);
    const authFailed = /token.*(invalid|expired|unauthorized)|401 unauthorized|403 forbidden/i.test(detail);
    const status = timedOut ? 504 : quotaLimited ? 429 : authFailed ? 503 : 502;
    const message = timedOut
      ? "Speech generation took too long. The hosted model may be busy; try a shorter script."
      : quotaLimited
        ? "The public Hugging Face ZeroGPU anonymous allowance is exhausted or busy. Please retry later."
        : authFailed
          ? "The public Hugging Face Space denied anonymous access. Confirm the Space is public."
          : (detail || "The hosted speech model is unavailable. Please retry shortly.");
    return res.status(status).json({
      error: timedOut ? "tts_timeout" : quotaLimited ? "hf_zerogpu_anonymous_limit" : authFailed ? "hf_public_access_denied" : "tts_provider_error",
      message
    });
  }
});



// --- ACE-Step Kaggle worker bridge (pull-based; no public Kaggle tunnel required) ---
const musicJobs = new Map();
// Legacy worker queue is kept empty for compatibility with older notebooks.
const musicQueue = [];
const musicSpaceQueue = [];
const MUSIC_JOB_TTL_MS = 60 * 60 * 1000;
const MUSIC_MAX_QUEUE = 20;
let musicSpaceWorkerActive = false;

function pruneMusicJobs() {
  const cutoff = Date.now() - MUSIC_JOB_TTL_MS;
  for (const [id, job] of musicJobs) {
    if (job.createdAt < cutoff && job.status !== "running") musicJobs.delete(id);
  }
}

function requireKaggleWorker(req, res, next) {
  const expected = process.env.KAGGLE_WORKER_TOKEN || "";
  const match = String(req.headers.authorization || "").match(/^Bearer\s+(.+)$/i);
  if (!expected) return res.status(503).json({ error: "music_worker_not_configured", message: "The legacy Kaggle worker is disabled for new music jobs." });
  if (!match) return res.status(401).json({ error: "unauthorized_worker" });
  const supplied = Buffer.from(match[1]);
  const wanted = Buffer.from(expected);
  if (supplied.length !== wanted.length || !crypto.timingSafeEqual(supplied, wanted)) {
    return res.status(401).json({ error: "unauthorized_worker" });
  }
  next();
}

async function drainHfMusicQueue() {
  if (musicSpaceWorkerActive) return;
  musicSpaceWorkerActive = true;
  try {
    while (musicSpaceQueue.length) {
      const id = musicSpaceQueue.shift();
      const job = musicJobs.get(id);
      if (!job || job.status !== "queued") continue;

      job.status = "running";
      job.updatedAt = Date.now();
      try {
        const client = await getSpaceClient(ACE_STEP_SPACE);
        const endpoint = await getSpaceEndpoint(ACE_STEP_SPACE, "generate_song");
        if (!endpoint.toLowerCase().includes("generate_song")) {
          throw new Error("The configured Hugging Face Space does not expose /generate_song yet.");
        }
        const prediction = await client.predict(endpoint, [
          job.input.prompt,
          job.input.lyrics,
          job.input.audio_duration,
          job.input.vocal_language,
          job.input.instrumental,
          job.input.thinking,
          job.input.audio_format
        ]);
        job.audio = await downloadGradioAudio(ACE_STEP_SPACE, prediction);
        job.mimeType = job.input.audio_format === "wav" ? "audio/wav"
          : job.input.audio_format === "flac" ? "audio/flac" : "audio/mpeg";
        job.filename = "openvoicelabs-music." + job.input.audio_format;
        job.metadata = {
          provider: "ACE-Step 1.5",
          space: ACE_STEP_SPACE,
          duration: job.input.audio_duration,
          completedAt: new Date().toISOString()
        };
        job.status = "succeeded";
        console.info("ACE-Step Space job completed:", id, job.audio.length, "bytes");
      } catch (error) {
        const detail = String(error?.message || "ACE-Step generation failed.");
        const quotaLimited = /zerogpu.*(limit|quota|busy)|quota.*(gpu|zerogpu)|gpu.*(quota|busy)/i.test(detail);
        job.error = quotaLimited
          ? "The public Hugging Face ZeroGPU is busy or its anonymous allowance is exhausted. Please retry later."
          : detail.slice(0, 500);
        job.status = "failed";
        console.error("ACE-Step Space job failed:", id, detail.slice(0, 500));
        // Drop a failed client so the next request can establish a clean connection.
        spaceClients.delete(ACE_STEP_SPACE);
        spaceEndpoints.delete(ACE_STEP_SPACE);
      } finally {
        job.updatedAt = Date.now();
      }
    }
  } finally {
    musicSpaceWorkerActive = false;
    if (musicSpaceQueue.length) queueMicrotask(() => { void drainHfMusicQueue(); });
  }
}

app.post("/api/v1/music/jobs", requireFirebaseUser, (req, res) => {
  pruneMusicJobs();
  const prompt = String(req.body?.prompt || req.body?.description || "").trim();
  const lyrics = String(req.body?.lyrics || "").trim();
  const requestedDuration = Number(req.body?.duration ?? req.body?.audio_duration ?? 45);
  const duration = Number.isFinite(requestedDuration) ? Math.min(60, Math.max(10, requestedDuration)) : 45;
  const instrumental = req.body?.instrumental === true;
  if (!prompt) return res.status(400).json({ error: "prompt_required", message: "Add a music description before generating." });
  if (prompt.length > 4000 || lyrics.length > 4000) {
    return res.status(413).json({ error: "music_input_too_long", message: "Keep the music description and lyrics under 4,000 characters." });
  }
  const pending = [...musicJobs.values()].filter((job) => job.status === "queued" || job.status === "running").length;
  if (pending >= MUSIC_MAX_QUEUE) return res.status(429).json({ error: "music_queue_full", message: "The ACE-Step ZeroGPU queue is busy. Try again shortly." });

  const id = crypto.randomUUID();
  const job = {
    id,
    uid: req.user.uid,
    provider: "ACE-Step 1.5",
    status: "queued",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    input: {
      prompt,
      lyrics,
      instrumental,
      audio_duration: duration,
      thinking: req.body?.thinking !== false,
      vocal_language: String(req.body?.vocal_language || "en").slice(0, 16),
      audio_format: ["mp3", "wav", "flac"].includes(String(req.body?.audio_format || "mp3").toLowerCase())
        ? String(req.body?.audio_format || "mp3").toLowerCase() : "mp3"
    },
    audio: null,
    mimeType: null,
    filename: null,
    metadata: null,
    error: null
  };
  musicJobs.set(id, job);
  musicSpaceQueue.push(id);
  void drainHfMusicQueue();
  res.status(202).json({
    jobId: id,
    status: job.status,
    provider: job.provider,
    statusUrl: "/api/v1/music/jobs/" + id
  });
});

app.get("/api/v1/music/jobs/:id", requireFirebaseUser, (req, res) => {
  const job = musicJobs.get(req.params.id);
  if (!job || job.uid !== req.user.uid) return res.status(404).json({ error: "music_job_not_found" });
  res.json({
    jobId: job.id,
    provider: job.provider || "ACE-Step 1.5",
    status: job.status,
    error: job.error,
    createdAt: new Date(job.createdAt).toISOString(),
    updatedAt: new Date(job.updatedAt).toISOString(),
    audioUrl: job.status === "succeeded" ? "/api/v1/music/jobs/" + job.id + "/audio" : null,
    metadata: job.metadata
  });
});

app.get("/api/v1/music/jobs/:id/audio", requireFirebaseUser, (req, res) => {
  const job = musicJobs.get(req.params.id);
  if (!job || job.uid !== req.user.uid || job.status !== "succeeded" || !job.audio) {
    return res.status(404).json({ error: "music_audio_not_ready" });
  }
  res.set({
    "Content-Type": job.mimeType || "audio/mpeg",
    "Content-Disposition": 'inline; filename="' + (job.filename || "openvoicelabs-music.mp3").replace(/["\r\n]/g, "") + '"',
    "Cache-Control": "private, no-store"
  });
  res.send(job.audio);
});

// Kaggle worker polls this endpoint. The worker makes outbound HTTPS requests only.
app.get("/api/internal/music/worker/next", requireKaggleWorker, (_req, res) => {
  pruneMusicJobs();
  while (musicQueue.length) {
    const id = musicQueue.shift();
    const job = musicJobs.get(id);
    if (!job || job.status !== "queued") continue;
    job.status = "running";
    job.updatedAt = Date.now();
    job.workerClaimedAt = Date.now();
    return res.json({ job: { id: job.id, ...job.input } });
  }
  res.json({ job: null, pollAfterMs: 8000 });
});

app.post("/api/internal/music/worker/:id/complete", requireKaggleWorker, (req, res) => {
  const job = musicJobs.get(req.params.id);
  if (!job || job.status !== "running") return res.status(404).json({ error: "music_job_not_found_or_not_running" });
  if (req.body?.status === "failed") {
    job.status = "failed";
    job.error = String(req.body?.error || "ACE-Step generation failed.").slice(0, 500);
    job.updatedAt = Date.now();
    return res.json({ ok: true, status: job.status });
  }
  const encoded = String(req.body?.audio_base64 || "");
  if (!encoded || encoded.length > 28 * 1024 * 1024) {
    return res.status(413).json({ error: "invalid_or_oversized_audio" });
  }
  let audio;
  try { audio = Buffer.from(encoded, "base64"); } catch { return res.status(400).json({ error: "invalid_audio_base64" }); }
  if (!audio.length) return res.status(400).json({ error: "empty_audio" });
  job.audio = audio;
  job.mimeType = String(req.body?.mime_type || "audio/mpeg").slice(0, 80);
  job.filename = String(req.body?.filename || "openvoicelabs-music.mp3").slice(0, 120);
  job.metadata = req.body?.metadata && typeof req.body.metadata === "object" ? req.body.metadata : null;
  job.status = "succeeded";
  job.updatedAt = Date.now();
  res.json({ ok: true, status: job.status, bytes: audio.length });
});

app.get("/api/internal/music/worker/health", requireKaggleWorker, (_req, res) => {
  res.json({
    status: "ok",
    queued: [...musicJobs.values()].filter((job) => job.status === "queued").length,
    running: [...musicJobs.values()].filter((job) => job.status === "running").length
  });
});
// --- End ACE-Step Kaggle worker bridge ---

app.use((err, _req, res, _next) => {
  if (err?.type === "entity.too.large") return res.status(413).json({ error: "payload_too_large", message: "The request is too large. Use a smaller voice sample." });
  if (err?.message?.includes("CORS")) return res.status(403).json({ error: "cors_blocked", message: "This website origin is not allowed." });
  console.error("Unhandled API error:", err);
  res.status(500).json({ error: "internal_error", message: "An unexpected server error occurred." });
});

app.listen(PORT, "0.0.0.0", () => console.log("OpenVoiceLabs backend listening on port " + PORT));
