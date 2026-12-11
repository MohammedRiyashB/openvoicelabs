---
library_name: transformers
pipeline_tag: text-to-speech
language:
  - ta
license: other
---

# OpenVoice M1

OpenVoice M1 is the planned Tamil-focused speech-generation model from OpenVoiceLabs.

**Status: in development — no trained OpenVoice M1 checkpoint exists in this repository yet.**

## Target

- Tamil Nadu conversational Tamil.
- Separate male and female voice options.
- Natural pacing, pauses, pronunciation and conversational delivery.
- English/Tamil code-mixing will be evaluated separately rather than assumed.

## Research baseline

The first Tamil Nadu male/female baseline to evaluate is AI4Bharat Indic-TTS FastPitch + HiFi-GAN. Its official documentation lists Tamil (native region Tamil Nadu) and both male/female speakers. AI4Bharat IndicF5 remains a secondary reference-conditioned benchmark. Both are upstream baselines, not OpenVoice M1 weights.

The earlier Qwen3-TTS experiment is archived as a non-Tamil-compatible path: the official Qwen fine-tuning documentation currently describes single-speaker fine-tuning and its published supported-language list does not include Tamil.

## Training status

Training is intentionally blocked. The project still needs verified access to licensed male/female Tamil speech, a training recipe that demonstrably initializes from the chosen pretrained checkpoint, a held-out validation split, and a successful short-run checkpoint load/inference test.

## Release requirements

A release must include trained weights, exact base checkpoint/revision, model configuration, tokenizer/vocoder files, dataset and speaker provenance, all applicable licence notices, training logs/metrics, Tamil native-speaker evaluation, male/female voice smoke tests, checksums, and a model-loading example.

Do not treat upstream Indic-TTS, IndicF5 or Qwen model files as OpenVoice M1.
