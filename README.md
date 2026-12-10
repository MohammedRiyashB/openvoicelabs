# OpenVoiceLabs

OpenVoiceLabs is a frontend-first AI voice and audio creation suite. The visual system and individual screen designs were created in Google Stitch and are preserved under `stitch-source/`.

## Frontend

- `index.html` — application entry point
- `styles.css` — responsive application shell and shared interaction styling
- `app.js` — client-side routing, Stitch screen loading, navigation, and UI feedback
- `stitch-source/stitch_elevenlabs_voice_ai_studio/` — original Stitch screen exports and Zest design system

## Run locally

Serve the repository root with any static HTTP server. Do not open `index.html` directly as a `file://` URL because the app loads screen HTML files with `fetch()`.

For example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Routes

The public marketing page is the default route. Select **Get Started** or open the studio to enter the workspace. The app uses hash routes such as `#/app/overview`, `#/app/text-to-speech`, and `#/app/voice-library`, so static hosting works without a server router.

## Current phase

This repository is intentionally frontend-only. Navigation and UI states are wired, but authentication, generation, uploads, billing, API keys, team data, storage, and downloads are placeholders until the backend phase. No secrets or API keys should be placed in the frontend.

## Design

The original Zest design system uses Bricolage Grotesque and Plus Jakarta Sans, a light lavender canvas, electric violet primary actions, amber and cyan accents, rounded controls, and soft tonal surfaces. Original Stitch exports remain unchanged for reference.


## Publish with GitHub Pages

1. Open the repository **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose branch `main` and folder `/(root)`, then save.
4. Open the Pages URL shown in Settings after the first deployment finishes.

The app uses hash-based routes and relative screen paths, so it works from the repository subpath on GitHub Pages.


## Automatic Firebase Hosting deployment

Every push to `main` runs the Firebase Hosting deployment workflow. It publishes the frontend and original Stitch screen files from the generated `dist/` folder.

### One-time Firebase setup

1. In Firebase Console, open the **openvoicelabs** project and enable **Hosting**.
2. Create a dedicated service account for GitHub Actions. Grant it the Firebase Hosting deployment permissions recommended by Firebase (at minimum, Firebase Hosting Admin; add Service Usage Consumer if your project requires it).
3. Create a JSON key for that service account and copy the complete JSON contents.
4. In GitHub, open **Settings → Secrets and variables → Actions → New repository secret**.
5. Name the secret exactly `FIREBASE_SERVICE_ACCOUNT_OPENVOICELABS` and paste the service-account JSON as its value. Never commit this JSON key into the repository.
6. Push any commit to `main`, or run **Deploy OpenVoiceLabs to Firebase Hosting** from the Actions tab.

The deployment workflow publishes the site to the Firebase Hosting live channel. The Firebase web app configuration in `firebase-init.js` is a client-side config, not a service-account credential. Restrict its API key to the required Firebase APIs and authorized website domains in Google Cloud Console.
