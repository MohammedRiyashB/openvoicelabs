---
pipeline_tag: text-to-speech
license: other
---

# OpenVoiceLabs Foundation — archived upstream checkpoints

**Status: research storage only. No OpenVoice M1 checkpoint is trained or published here.**

This repository currently stores an upstream Qwen3-TTS 0.6B Base snapshot under:

- upstream/qwen3-tts-0.6b-base/

The Qwen3-TTS checkpoint files retain the upstream Qwen model licence and notices (Apache License 2.0). The original OpenVoiceLabs documentation and scaffold code are separately MIT-licensed. This repository contains mixed-origin research materials, so do not treat one repository-level licence badge as replacing the notices that accompany each component.

## Tamil status

Qwen3-TTS does not list Tamil among its official supported languages, and the current documented fine-tuning workflow is single-speaker. These weights are archived as a non-Tamil experiment and are not the Tamil OpenVoice M1 base.

The current Tamil baseline research is carried out separately using the AI4Bharat Indic-TTS Tamil male/female checkpoint and an optional IndicF5 comparison. No derived training weights are present here.

## Project state

- Dataset repository: https://huggingface.co/datasets/Earthaioa/OpenVoiceLabs-Dataset (currently empty; no training audio or manifests).
- Intended model repository: https://huggingface.co/Earthaioa/OpenVoice_M1 (placeholder model card; no checkpoint).
- GitHub source and validation: https://github.com/MohammedRiyashB/openvoicelabs

Do not advertise the upstream Qwen snapshot as OpenVoice M1 or use it for Tamil synthesis.