# OpenVoiceLabs Music Studio

OpenVoiceLabs is being rebranded as a music-first creative workspace. The current frontend uses the existing Neo-Brutalist / Soft Brutalism visual identity and focuses on song ideation.

## Frontend

- Music-focused home and creation workspace
- Song brief composer with prompt, title, genre, mood, language and vocal mode
- Automatic or user-written lyrics mode
- Explore page with styled creative starter cards
- My Library with locally saved song drafts
- Firebase email/password sign-in and sign-up
- Google sign-in and password reset
- Responsive desktop and mobile navigation

## Current status

The music-first frontend is connected to the Render API. New song jobs are queued by the backend and sent anonymously to the public ACE-Step 1.5 Space (`Earthaioa/openvoicelabs`) using Hugging Face ZeroGPU. Generated audio is returned through the authenticated backend for playback and download. The Space deployment is synchronized from `spaces/openvoicelabs-acestep/` by GitHub Actions.

The previous voice/TTS/dubbing/agent frontend is no longer loaded by `index.html`. Legacy backend files and configuration are retained separately so the music frontend migration does not accidentally delete or break existing server settings.

## Run locally

Serve the repository root with any static web server. Firebase Authentication uses the Firebase Hosting SDK scripts included in `index.html`; local auth requires the project's Firebase configuration and an authorized domain.

## Firebase Hosting

The repository includes `firebase.json` with the public root configured for Firebase Hosting. To publish the frontend, run the Firebase CLI from the repository root:

```bash
firebase deploy --only hosting
```

Render reads `HF_MUSIC_SPACE=Earthaioa/openvoicelabs` and calls the public Space without a Hugging Face token. Firebase ID tokens are used only between the browser and Render. Never commit provider credentials or private API keys.
