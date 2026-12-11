---
pretty_name: OpenVoiceLabs Speech Dataset
task_categories:
  - text-to-speech
language:
  - en
  - ta
---

# OpenVoiceLabs Speech Dataset

Dataset repository initialized. No training examples are included yet. Training must not start until audio and transcript files are uploaded and validated.

## Required layout

```text
audio/speaker_001/reference.wav
audio/speaker_001/train/utt_000001.wav
audio/speaker_001/validation/utt_000101.wav
metadata/train.jsonl
metadata/validation.jsonl
```

Each JSONL row must contain:

```json
{"audio":"audio/speaker_001/train/utt_000001.wav","text":"Exact spoken words.","ref_audio":"audio/speaker_001/reference.wav"}
```

The current Qwen3-TTS fine-tuning path is single-speaker. Use the same consenting speaker across languages in one run; separate speakers require separate runs unless the training architecture changes.

Upload only audio you own or have explicit training and redistribution permission to use. Use clean WAV speech, accurate verbatim transcripts, no overlapping speakers or background music, and keep validation audio separate. Document source and consent without publishing private information.

Important: Qwen3-TTS officially lists Chinese, English, Japanese, Korean, German, French, Russian, Portuguese, Spanish and Italian. Tamil is not in that list; Tamil audio alone does not guarantee Tamil support. Tamil needs separate language-coverage research and evaluation before being claimed as supported.

No dataset licence is declared until the rights for every source recording are confirmed.
