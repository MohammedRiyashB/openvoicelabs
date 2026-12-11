# OpenVoiceLabs Foundation

Independent research project for a multilingual, expressive speech-generation model.

> Current status: engineering scaffold and voice-evaluation work only. No trained OpenVoice M1 weights, production inference engine, or verified benchmark results are published yet.

## Current Tamil direction

The target is Tamil Nadu conversational Tamil with separate male and female voice options. Qwen3-TTS 0.6B was fetched as an earlier experiment, but it is not the Tamil training base: Tamil is not listed in the official Qwen3-TTS supported languages.

The current Tamil baseline candidate is AI4Bharat IndicF5, whose published model card supports Tamil and reference-audio-conditioned synthesis. Before adapting or training it, the exact model code, checkpoint loader, dataset rights, and training recipe must be verified. The public IndicF5 fine-tuning CLI currently has its pretrained-checkpoint loading block commented out; it must not be run as-is.

## Verified project state

- Qwen3-TTS 0.6B Base is stored in Earthaioa/OpenVoiceLabs-Foundation as an archived experiment.
- Earthaioa/OpenVoiceLabs-Dataset is empty until legally sourced male/female Tamil audio and manifests are uploaded.
- Earthaioa/OpenVoice_M1 is a model-card placeholder; it has no trained checkpoint.
- Hugging Face account audit found no Spaces owned by this account; the existing GitHub Space deployments are templates only and are not live Spaces.

## Research files

- AUDIT_2026-12-11.md — evidence-based repository and Hub audit.
- MODEL_DECISION.md — Tamil model and training-path decision.
- OpenVoice_M1_Tamil_Male_Female_Preflight.ipynb — gated dataset access, reference extraction and IndicF5 male/female benchmark.
- validate_hf_dataset.py — strict two-speaker data gate.
- DATA_POLICY.md — data provenance and speaker-consent requirements.
- model_registry.json — tracked base models and their current roles.

## Data and voice consent

Use only speech data with documented training rights. Preserve attribution and licence notices. Obtain informed, documented permission before cloning a person's voice. Do not use private recordings, scraped personal audio or copyrighted material without appropriate rights.

## License

Original scaffold code and documentation are MIT-licensed. Third-party models, datasets, checkpoints and assets retain their own licences and terms.
