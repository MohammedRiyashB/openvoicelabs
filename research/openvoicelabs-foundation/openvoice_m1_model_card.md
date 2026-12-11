---
library_name: transformers
pipeline_tag: text-to-speech
license: apache-2.0
base_model: Qwen/Qwen3-TTS-12Hz-0.6B-Base
---

# OpenVoice M1

OpenVoice M1 is the planned trained speech model from OpenVoiceLabs.

**Status: In development — no trained OpenVoice M1 checkpoint has been published yet.**

The upstream Qwen3-TTS checkpoint is stored separately in [OpenVoiceLabs-Foundation](https://huggingface.co/Earthaioa/OpenVoiceLabs-Foundation) and must not be represented as OpenVoice M1 weights.

The final release must include trained weights, config/tokenizer files, data provenance and licence summary, training report, language-by-language evaluation, inference smoke-test results and checksums.

The initial engineering path uses Qwen3-TTS 0.6B Base fine-tuning. The upstream official recipe currently documents single-speaker fine-tuning. This is not from-scratch multilingual foundation pretraining; supported languages must be measured rather than assumed.

Base architecture and checkpoint: [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS), subject to upstream licence and notices.
