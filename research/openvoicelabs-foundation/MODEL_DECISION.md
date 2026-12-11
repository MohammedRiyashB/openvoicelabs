# Tamil model decision — 11 December 2026

## Decision

Do not continue the Qwen3-TTS training notebook for Tamil. Keep the fetched Qwen3 0.6B Base files as an archived experiment only.

Use AI4Bharat IndicF5 as the first Tamil inference benchmark because its model card explicitly lists Tamil and documents reference-audio + exact-reference-transcript conditioning. Evaluate it with one male and one female Tamil reference sample.

Use AI4Bharat Rasa as the primary candidate source for Tamil male/female reference and training recordings, subject to the user accepting the gated dataset terms. The dataset card reports 29.94 hours / 19,871 female utterances and 26.18 hours / 16,790 male utterances for Tamil, CC-BY-4.0.

## Why not start training immediately?

The public IndicF5 training repository has a finetune_cli.py that declares a --pretrain argument, but the section that selects/loads the pre-trained checkpoint is commented out. Its code then constructs a DiT model and passes it to the Trainer without loading IndicF5 checkpoint weights. This is not a verified fine-tuning recipe.

The Qwen3-TTS official recipe is not suitable for the requested target: it currently documents single-speaker fine-tuning, and Tamil is not in the official supported language list.

Indic Parler-TTS supports Tamil, but the model-card speaker inventory is not consistent across its current and pretrained cards; one version lists no Tamil male speaker. It remains a secondary benchmark, not the selected male/female foundation.

Indic-Speak lists Tamil and male/female speaker voices, but it has an additional Indic Open Model License. Public hosted API/service use can require written approval, so it is not the default OpenVoiceLabs website candidate.

## Training design target

A single multi-speaker system should be conditioned by the correct male or female speaker identity/reference. The project dataset is organised as two clean speaker partitions and two disjoint train/validation partitions. This data format is a project canonical format; a tested conversion adapter is required for any chosen trainer.

Do not train on only one male and one female clip. The reference clips are for inference conditioning and voice smoke tests; a real training corpus must contain many hours of clean utterances and exact transcripts.

## Next release gates

1. The user accepts access to IndicF5 and Rasa on Hugging Face.
2. The preflight notebook extracts male and female Tamil references without downloading the full Rasa corpus.
3. IndicF5 generates and a native Tamil listener approves the voice/pronunciation quality.
4. A compatible trainer and exact base-checkpoint loading path are tested independently on a small subset.
5. Full train/validation data pass the strict manifest and audio validator.
6. A short GPU training run produces a checkpoint that reloads and passes held-out audio tests.
7. Only then may OpenVoice M1 be called trained or published as a model release.
