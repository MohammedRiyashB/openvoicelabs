# Architecture specification — draft v0.1

This is a design specification, not a claim that a trained model exists.

```text
Text + language + style prompt + optional reference audio
                         |
              normalization / tokenizer
                         |
                     Text encoder
                         |
          +--------------+--------------+
          |                             |
    Prosody planner               Speaker encoder
          |                             |
          +--------------+--------------+
                         |
             Speech-token transformer
                         |
                  acoustic tokens
                         |
                Neural audio decoder
                         |
                 waveform / chunks
```

## Components
- **Text frontend:** normalize numbers, dates, punctuation and abbreviations. Accept explicit language; use phonemes where supported and grapheme fallback elsewhere.
- **Prosody planner:** structured style conditioning (neutral, calm, cheerful, narration, emphatic). Measure quality per language.
- **Speaker conditioning:** speaker encoder trained on licensed, consented speech. Validate duration, clipping, sample rate and intelligibility.
- **Speech-token model:** start with a reproducible small baseline or legally compatible open checkpoint. Benchmark intelligibility, speaker similarity, token rate and latency before scaling.
- **Audio decoder:** keep codec/tokenizer and waveform decoder modular and versioned.
- **Runtime:** batch and streaming APIs, cancellation, safe temporary files, observability and service-side resource limits.

## Training stages
1. Audit data provenance, license, language, speaker consent and quality.
2. Preprocess audio/text and split by speaker.
3. Train or adapt a license-compatible baseline.
4. Fine-tune on high-quality consented multilingual speech.
5. Optional teacher-student distillation only where teacher terms allow it.
6. Evaluate, ablate and publish reproducible results.

## Evaluation
WER/CER by language with human review; MOS/pairwise preference; speaker similarity and leakage checks; pronunciation tests; first-audio latency, real-time factor, throughput and peak RAM/VRAM.

## Release gates
Do not publish checkpoints until training rights, provenance, evaluation, limitations, safety notes and inference requirements are documented.
