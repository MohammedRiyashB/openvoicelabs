# OpenVoiceLabs Foundation

Independent research project for a multilingual, expressive speech-generation model.

> Current status: the official Tamil male/female baseline has passed an end-to-end CPU checkpoint and WAV-generation smoke test. OpenVoice M1 itself is not trained, and no production inference endpoint has been published.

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
- Tamil two-speaker dataset validation and notebook CI pass on GitHub Actions (12 tests).
- The official 1.52 GB Indic-TTS Tamil checkpoint was downloaded in CI, loaded with FastPitch + HiFi-GAN, and generated both speaker previews on CPU. The test confirmed speaker IDs `female=0`, `male=1`; both 22,050 Hz WAVs were reopened and validated.
- A live Colab T4 run and a Tamil-native human quality/accent review are still pending. CPU smoke success does not prove T4 performance or subjective naturalness.

## Research files

- AUDIT_2026-12-11.md — evidence-based Hub and training audit.
- MODEL_DECISION.md — Tamil model and training-path decision.
- OpenVoice_M1_Tamil_Baseline_Compare.ipynb — isolated Python 3.10/T4 baseline notebook with speaker-map and WAV checks.
- smoke_test_indic_tts_cpu.py — automated real-checkpoint CPU inference smoke test that generates male/female WAVs.
- TAMIL_NOTEBOOK_DEEP_AUDIT_2026-12-11.md — source-level audit, discovered issues and current verification boundary.
- OpenVoice_M1_Tamil_Male_Female_Preflight.ipynb — optional gated Rasa/IndicF5 reference benchmark.
- validate_hf_dataset.py — strict two-speaker data gate (5,000 train + 500 validation utterances minimum per speaker).
- DATA_POLICY.md — data provenance and speaker-consent requirements.
- model_registry.json — pinned model roles and release status.

## Latest runtime verification

- CPU checkpoint smoke: [GitHub Actions run](https://github.com/MohammedRiyashB/openvoicelabs/actions/runs/48776565412) — passed. [Generated male/female WAV artifact](https://github.com/MohammedRiyashB/openvoicelabs/actions/runs/48776565412/artifacts/16518522121).
- Static model-pipeline CI: [GitHub Actions run](https://github.com/MohammedRiyashB/openvoicelabs/actions/runs/48776607958) — 12 tests passed.
- Firebase deployment workflow: [GitHub Actions run](https://github.com/MohammedRiyashB/openvoicelabs/actions/runs/48776608007) — passed.

## Data and voice consent

Use only speech data with documented training rights. Preserve attribution and licence notices. Obtain informed, documented permission before cloning an identifiable person's voice. Do not use private recordings, scraped personal audio or copyrighted material without appropriate rights.

## License

Original scaffold code and documentation are MIT-licensed. Third-party model code, checkpoints and datasets retain their own licences and terms.
