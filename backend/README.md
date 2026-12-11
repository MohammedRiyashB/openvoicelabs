# OpenVoiceLabs API

Node.js 20 + Express backend for Render.

## Live routes

- `GET /api/health` — public service and integration readiness.
- `GET /api/v1/tts/catalog` — authenticated speech model and language catalog.
- `POST /api/v1/agents/session` — creates an authenticated agent session.
- `POST /api/v1/agents/chat` — authenticated OpenRouter chat completion with conversation history.
- `POST /api/v1/tts/generate` — authenticated multilingual speech generation. Returns a WAV audio response.

All `/api/v1/*` routes require a Firebase ID token in `Authorization: Bearer <token>`. Firebase Admin verifies the token. OpenRouter and Hugging Face credentials remain server-side; never place provider keys in frontend JavaScript.

## Connected providers

**OpenRouter** generates the agent's text response. Set `OPENROUTER_API_KEY` and choose a model/router ID with `OPENROUTER_MODEL` (default: `openrouter/free`). The frontend sends only the Firebase ID token to this backend.

**Chatterbox Multilingual** is the default global speech model. It supports 23 languages: Arabic, Danish, German, Greek, English, Spanish, Finnish, French, Hebrew, Hindi, Italian, Japanese, Korean, Malay, Dutch, Norwegian, Polish, Portuguese, Russian, Swedish, Swahili, Turkish and Chinese. It has a built-in language-matched voice; an optional permitted reference recording can guide speaker style. The hosted Space limits each inference call to 300 characters, so the backend splits longer scripts into short segments and combines the resulting WAV audio.

**Svara TTS** is the automatic choice for 18 Indian languages plus Indian English: Assamese, Bengali, Bhojpuri, Bodo, Chhattisgarhi, Dogri, Gujarati, Hindi, Kannada, Maithili, Magahi, Malayalam, Marathi, Nepali, Punjabi, Sanskrit, Tamil and Telugu, plus English (Indian). It provides Male/Female voice styles and emotion tags. **AI4Bharat IndicF5** remains an optional reference-voice model for 11 Indian languages: Assamese, Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil and Telugu. IndicF5 requires a voice recording and the exact transcript spoken in that recording. Only use recordings you own or have explicit permission to use.

The language list is model-dependent; this service does not claim support for every language. Shared public Hugging Face Spaces can be queued, paused or temporarily unavailable, and their availability is outside this app's control.

## TTS request

```json
{
  "text": "Hello from OpenVoiceLabs.",
  "language": "en",
  "provider": "auto",
  "exaggeration": 0.5,
  "pace": 0.5,
  "temperature": 0.8,
  "referenceAudioBase64": "",
  "referenceText": ""
}
```

- `language` is a supported language code from `GET /api/v1/tts/catalog`.
- `provider` is `auto`, `chatterbox`, `indicf5` or `svara`.
- For IndicF5, include a base64 audio data URL and the exact `referenceText`.
- Reference audio is limited to 4 MB. Script text is limited to 5,000 characters.
- Response content type is `audio/wav`.

## Render environment variables

- `FIREBASE_SERVICE_ACCOUNT_JSON`: complete Firebase service-account JSON. Keep it private.
- `OPENROUTER_API_KEY`: OpenRouter API key.
- `OPENROUTER_MODEL`: enabled OpenRouter model/router ID.
- `ALLOWED_ORIGINS`: comma-separated frontend origins.
- `APP_URL`: public frontend URL used in the OpenRouter request metadata.
- `HF_TTS_SPACE`: Chatterbox Space ID; defaults to `ResembleAI/Chatterbox-Multilingual-TTS`.
- `HF_INDIC_TTS_SPACE`: IndicF5 Space ID; defaults to `ai4bharat/IndicF5`.
- `HF_SVARA_TTS_SPACE`: Svara Space ID; defaults to `kenpath/svara-tts`.
- `HF_TOKEN`: **required** Hugging Face user access token for authenticated Render-to-ZeroGPU requests. Create a read token at https://huggingface.co/settings/tokens and add it only to the Render service environment. It is never sent to the browser. ZeroGPU usage is charged against the Hugging Face account that owns this token; authentication does not remove that account's quota.

## Local development

```sh
npm install
cp .env.example .env
npm run dev
```

## Not yet provided by this backend

The current agent test is OpenRouter text chat followed by a separate hosted TTS request. It is not low-latency live voice streaming. Speech-to-text, WebSocket/WebRTC transport, transcription, dubbing, music, sound effects, image/video generation, payment processing and persistent agent/project storage need their own provider integrations. The remaining UI preview cards must not be treated as active services.
