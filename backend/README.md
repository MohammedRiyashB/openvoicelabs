# OpenVoiceLabs API

Node.js 20 + Express backend for Render.

## Live routes

- `GET /api/health` — public service and integration readiness.
- `GET /api/health/music-space` — checks the public ACE-Step Space API without an HF token.
- `POST /api/v1/music/jobs` — authenticated ACE-Step 1.5 song generation job.
- `GET /api/v1/music/jobs/:id` — authenticated generation status.
- `GET /api/v1/music/jobs/:id/audio` — authenticated generated audio download.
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

## Local development

```sh
npm install
cp .env.example .env
npm run dev
```

## ACE-Step 1.5 music generation

The music creation page submits jobs to the authenticated Render API. Render connects to the public `HF_MUSIC_SPACE` Gradio endpoint `/generate_song` using `@gradio/client` with no Hugging Face token. The Space runs ACE-Step 1.5 Turbo with the 0.6B 5Hz language model on on-demand ZeroGPU.

Set `HF_MUSIC_SPACE=Earthaioa/openvoicelabs` in Render. No `HF_TOKEN` is required for generation from a public Space. The website's Firebase ID token is verified by Render; the model request itself is anonymous and uses the Space's shared ZeroGPU allowance.

Jobs are queued one at a time in the Render process. The free Render service can sleep and its in-memory job queue is not a durable database. Public ZeroGPU capacity and anonymous allowance are shared and limited; this is not unlimited or guaranteed 24/7 generation.

The API also retains legacy Kaggle worker endpoints for compatibility with older notebooks, but new website jobs are processed by the Hugging Face ACE-Step Space.

## Still separate

The current agent test is OpenRouter text chat followed by a separate hosted TTS request. It is not low-latency live voice streaming. Speech-to-text, WebSocket/WebRTC transport, transcription, dubbing, sound effects, image/video generation, payment processing and persistent agent/project storage need their own provider integrations. The remaining UI preview cards must not be treated as active services.


### Hugging Face TTS connection

The Chatterbox and Qwen public Spaces are called without an HF token. No HF_TOKEN Render environment variable is required. Requests use Hugging Face's anonymous ZeroGPU allowance, which is shared and tightly limited; this is not unlimited generation. OpenVoiceLabs still requires Firebase sign-in for its generation API.
