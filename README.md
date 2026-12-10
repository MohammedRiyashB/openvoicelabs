# OpenVoiceLabs

OpenVoiceLabs is an original AI voice and audio creation workspace. The product direction is broad creative-suite coverage with a distinct OpenVoiceLabs identity and interface.

## Frontend workspace coverage
- Marketing homepage and creative-suite directory
- Studio timeline workspace
- Text to Speech and Text to Dialogue
- AI Dubbing
- Sound Effects, Music, and Image & Video briefs
- Voice Changer, Speech to Text, and Voice Isolator
- Voice Design, Voice Cloning consent flow, Voice Remix
- Voice Library, My Voices, and Pronunciation Dictionary
- Forced Alignment
- Conversational Agents and Realtime Playground
- Audio Native publishing preview
- Projects, API connections, Usage & Billing, and Settings

## Current implementation status
This repository contains the responsive OpenVoiceLabs frontend and an initial Render backend. Firebase Authentication remains the frontend identity provider. The backend now includes Firebase ID-token verification, an OpenRouter-powered text-agent endpoint, agent session initialization, health checks, CORS restrictions and request rate limiting.

**Important:** the first backend milestone is text chat only. Live microphone streaming, speech-to-text, text-to-speech, WebSocket/WebRTC realtime transport, billing, and persistent project/agent storage are not implemented yet. Other creative tools remain preview interfaces until their provider integrations are added and tested. Usage figures and sample project data are illustrative.

## Run locally
Open `index.html` in a browser, or serve this directory with a static web server.

## GitHub Pages
In repository Settings → Pages, select **Deploy from a branch**, choose `main` and the root folder, then save.

## Backend deployment (Render)
A Render Blueprint is provided in `render.yaml`. Create a Render Web Service from this repository using the blueprint, or configure `backend/` as the Root Directory, `npm install` as Build Command and `npm start` as Start Command. Set `FIREBASE_SERVICE_ACCOUNT_JSON` and `OPENROUTER_API_KEY` as private Render environment variables. Never commit provider credentials.

After Render deploys, set `window.OPENVOICELABS_API_URL` to the Render service URL before the frontend calls the agent API. The agent chat UI is wired to the authenticated backend routes. See `backend/README.md` for required variables and endpoint details.
