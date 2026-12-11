# Model Availability and License Audit

Audit date: 2026-12-11

This document records which previously discussed TTS systems can legally be downloaded and considered for OpenVoiceLabs research. It is not a claim that any model has been merged, trained, or deployed.

## Decision summary

| Previously discussed system | Public weights | License / access | OpenVoiceLabs decision |
|---|---:|---|---|
| Qwen3-TTS (0.6B / 1.7B variants) | Yes | Apache-2.0 project; verify each exact checkpoint card before redistribution | Primary open-weight research candidate |
| Kokoro-82M v1.0 | Yes | Apache-2.0 | Lightweight baseline; evaluate for fast inference |
| Chatterbox Multilingual V3 | Yes | MIT on official Hugging Face model card | Fine-tuning candidate; verify data/model card terms at pinned revision |
| Orpheus TTS | Yes | Apache-2.0 official repository | Architecture / fine-tuning candidate; verify exact checkpoint and dataset provenance |
| Fish Audio S3 Pro | No public self-hostable weights | API model; self-hosting only under enterprise agreement | API benchmark only; do not attempt weight download |
| Fish Audio Drama 3 | Yes | Fish Audio Community License | Exclude from training another speech model: license prohibits using materials to train other speech models; hosted TTS service also needs separate written license |
| Fish Audio S2-Pro | Yes | Fish Audio Research License | Research-only; not a production/commercial foundation candidate |
| ElevenLabs v4 Turbo | No public weights identified | Proprietary service | Benchmark only |
| Cartesia Sonic 3 / 3.6 | No public weights identified | Proprietary API | Benchmark only |
| Gemini TTS (including 3.1 Flash TTS) | No public weights identified | Proprietary API | Benchmark only |
| OpenAI gpt-4o-mini-tts | No public weights identified | Proprietary API; API model is deprecated with a stated shutdown date of 2027-01-06 | Benchmark only; do not treat as downloadable |

## Recommended research order

1. Qwen3-TTS 0.6B Base: first candidate for multilingual voice-cloning research. Compare its tokenizer, speech representation, text frontend, and training recipe before choosing a fine-tuning path.
2. Chatterbox Multilingual V3: compare cloning quality, language coverage, and emotion control. Do not combine weights directly with Qwen.
3. Orpheus: inspect its codec/token pipeline and streaming architecture; evaluate whether selected design ideas can be independently implemented.
4. Kokoro-82M: use as the compact CPU/browser baseline, not as a direct weight-merge target.

## Important technical and legal constraints

- Different architectures, tokenizers, audio codecs, sample rates, and speaker-conditioning spaces mean their weights cannot simply be averaged or merged.
- API access does not grant access to model weights, training data, or permission to distill a proprietary model.
- Do not use model-generated outputs as training data unless the provider's terms explicitly allow that use.
- Do not train on Fish Audio Drama 3 outputs or weights for another speech model under its current Community License.
- Before downloading, pin the exact repository revision, read its LICENSE and model card, record checksums, and preserve attribution and notices.
- Before public redistribution or offering hosted TTS, obtain legal review of the selected checkpoint and training data terms.

## Source links

- Qwen3-TTS: https://github.com/QwenLM/Qwen3-TTS
- Kokoro-82M: https://huggingface.co/hexgrad/Kokoro-82M
- Chatterbox: https://huggingface.co/ResembleAI/chatterbox
- Orpheus: https://github.com/canopyai/Orpheus-TTS
- Fish Audio model and license information: https://speech.fish.audio/ and https://github.com/fishaudio/fish-speech
- Fish Audio API / self-hosting policy: https://fish.audio/text-to-speech-api/
- OpenAI TTS API documentation: https://developers.openai.com/api/docs/guides/text-to-speech

## Current implementation status

This audit is documentation only. No model weights have been downloaded into this repository, no third-party weights have been modified, and no OpenVoiceLabs model has been trained yet.
