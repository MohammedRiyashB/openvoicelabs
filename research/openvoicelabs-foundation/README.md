# OpenVoiceLabs Foundation

Independent research project for a multilingual, expressive speech-generation model.

> Current status: code, data validation and baseline-evaluation scaffolding. No trained OpenVoice M1 checkpoint or verified production inference endpoint has been published.

## Tamil direction

Target: natural Tamil Nadu conversational Tamil with male and female voice selection.

First baseline to evaluate: AI4Bharat Indic-TTS Tamil FastPitch + HiFi-GAN checkpoint. Its official inference documentation identifies Tamil's native region as Tamil Nadu and lists both male and female speakers. It exposes a male/female speaker selector in the published inference sample. The Tamil checkpoint release is approximately 1.52 GB.

Second benchmark: AI4Bharat IndicF5, a reference-audio-conditioned Tamil model. Compare actual generated audio with the Indic-TTS voice samples before choosing a foundation or training path.

The earlier Qwen3-TTS 0.6B Base files remain archived in this repository but are not the Tamil model: the official Qwen language list does not include Tamil.

## Verified project state

- Qwen3-TTS Base weights are stored under upstream/qwen3-tts-0.6b-base (~2.51 GB), archived as a non-Tamil experiment.
- Earthaioa/OpenVoiceLabs-Dataset is empty until legally cleared audio and manifests are added.
- Earthaioa/OpenVoice_M1 is a placeholder model card with no trained checkpoint.
- The Hugging Face owner account currently has no live Spaces. GitHub Space folders are templates, not deployed endpoints.
- Tamil two-speaker dataset validation and notebook CI pass on GitHub Actions.
- Actual Indic-TTS/IndicF5 Colab inference has not yet been run; baseline sound quality is not verified.

## Research files

- AUDIT_2026-12-11.md — evidence-based Hub and training audit.
- MODEL_DECISION.md — Tamil model and training-path decision.
- OpenVoice_M1_Tamil_Baseline_Compare.ipynb — isolated Python 3.10 setup and upstream Tamil male/female model smoke test.
- OpenVoice_M1_Tamil_Male_Female_Preflight.ipynb — optional gated Rasa/IndicF5 reference benchmark.
- validate_hf_dataset.py — strict two-speaker data gate (5,000 train + 500 validation utterances minimum per speaker).
- DATA_POLICY.md — data provenance and speaker-consent requirements.
- model_registry.json — pinned model roles and release status.

## Data and voice consent

Use only speech data with documented training rights. Preserve attribution and licence notices. Obtain informed, documented permission before cloning an identifiable person's voice. Do not use private recordings, scraped personal audio or copyrighted material without appropriate rights.

## License

Original scaffold code and documentation are MIT-licensed. Third-party model code, checkpoints and datasets retain their own licences and terms.
