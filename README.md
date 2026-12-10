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
This repository is a responsive frontend preview. It includes navigation, page layouts, forms, upload selection, sample workspaces, timeline and usage visualizations, voice discovery, dubbing steps, and preview-mode interactions.

**AI processing is not live yet.** Speech generation, transcription, cloning, dubbing, music, sound effects, image/video generation, realtime agents, authentication, billing, and persistent project storage require backend services and authorized providers. Preview actions must not be represented as completed generation. Usage figures and sample project data are illustrative.

## Run locally
Open `index.html` in a browser, or serve this directory with a static web server.

## GitHub Pages
In repository Settings → Pages, select **Deploy from a branch**, choose `main` and the root folder, then save.

## Backend integration
Implement server-side routes for speech generation, transcription, voice design/cloning, dubbing, audio processing, music, sound effects, media generation, realtime agents, authentication, projects, billing, and usage. Keep provider credentials server-side; never expose production API keys in browser code.
