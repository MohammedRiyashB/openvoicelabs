# OpenVoiceLabs Foundation

Independent research project for a multilingual, expressive speech-generation model.

> **Current status:** architecture and engineering scaffold only. No trained weights, production inference engine, or benchmark results are included yet.

## Goals
- Natural multilingual speech synthesis.
- Promptable style, emotion and prosody.
- Consent-based reference-voice conditioning.
- Multi-speaker dialogue and streaming as staged capabilities.
- Efficient CPU/GPU inference.

## Research references
Qwen3-TTS, Fish Audio S3, ElevenLabs, Cartesia Sonic, Gemini TTS, Kokoro, OpenAI TTS, Chatterbox and Orpheus are research/benchmark references. They are not bundled components. Proprietary weights, code, datasets, trademarks and outputs are not copied.

## Proposed architecture
1. Text frontend: normalization, language handling, phonemization/tokenization.
2. Prosody planner: style, emotion, rhythm and duration conditioning.
3. Text and speaker encoders: text features plus optional consented reference-audio embedding.
4. Speech-token transformer: predicts discrete acoustic tokens.
5. Audio decoder: reconstructs waveform audio.
6. Runtime: streaming, batching, cancellation and request isolation.

We will select a trainable baseline only after checking its license, dataset compatibility and compute requirements. Unrelated checkpoints must not be merged by naive weight averaging.

## Repository map
- `docs/ARCHITECTURE.md` — system design and training stages.
- `configs/model_config.json` — initial model configuration.
- `src/openvoicelabs/` — typed component interfaces and config loader.
- `training/` — data and training requirements.
- `inference/` — planned synthesis API.
- `evaluation/` — quality and performance evaluation plan.
- `DATA_POLICY.md` — dataset provenance and speaker-consent rules.

## Data and voice consent
Use only speech data with documented training rights. Obtain informed consent before using a person's voice for cloning. Do not use private recordings or impersonate people without authorization.

## License
Original scaffold code and documentation are MIT-licensed. Third-party models, datasets, checkpoints and assets retain their own licenses and terms.
