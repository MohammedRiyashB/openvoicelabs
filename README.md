# OpenVoice Labs — Frontend

A responsive, frontend-only AI voice workspace. The visual direction combines a focused voice-generation workspace with multilingual dubbing, audio transformation and voice discovery flows.

## Included
- Home dashboard with quick actions and recent projects
- Text-to-speech editor with voice selection, model/language settings, range controls and browser-native demo playback
- Multilingual dubbing wizard: upload → language settings → review/export preview
- Voice changer, speech-to-text and voice-isolator upload flows
- Voice library with filters and favorites
- Projects view with search
- Responsive desktop and mobile navigation

## Run locally
Open `index.html` in a browser, or serve the folder with any static web server.

## GitHub Pages
In the repository settings, open **Pages**, choose **Deploy from a branch**, select `main` and the root folder, then save. No build step is required.

## Backend integration points
The UI deliberately uses demo data. Connect APIs in `app.js` for:
- Speech generation and generated audio playback
- Voice catalog, voice previews, favorites and custom voices
- Dubbing upload, translation, speaker detection, lip sync and export
- Audio conversion, transcription and voice isolation
- Authentication, projects, credits, billing and account settings

The browser-native speech preview is only a local UI preview. It is not OpenVoice model output. No user files are uploaded by this frontend.
