# OpenVoiceLabs

OpenVoiceLabs is a branded AI voice and audio creation workspace. Its product direction covers a broad creative suite while using an original OpenVoiceLabs interface and identity.

## Workspace screens
- Home and Studio production workspace
- Text to Speech and Text to Dialogue
- AI Dubbing
- Sound Effects, Music and Image & Video workspaces
- Voice Changer, Speech to Text and Voice Isolator
- Voice Design, Voice Cloning, Voice Remix, Forced Alignment and Pronunciation Dictionary workspaces
- Voice Library and My Voices
- Conversational Agents, Realtime Playground and Audio Native workspaces
- Projects, API connection, Usage & Billing, and Settings

## Current implementation status
The repository currently contains a responsive frontend preview. Screens include interactive navigation, editors, upload selection, configuration controls, sample content and preview-mode actions. Generation, transcription, cloning, dubbing, music, sound effects, agent deployment, authentication, billing and persistent project storage are not live until connected to backend services and authorized AI providers. Demo actions must not be represented as completed generation.

## Run locally
Open `index.html` in a browser, or serve this directory with a static web server.

## GitHub Pages
In repository Settings → Pages, select **Deploy from a branch**, choose `main` and the root folder, then save.

## Backend integration
Implement server-side routes for speech generation, transcription, voice design/cloning, dubbing, audio processing, music and sound effects, realtime agents, authentication, projects, billing and usage. Keep provider credentials server-side; never expose production API keys in browser code.
