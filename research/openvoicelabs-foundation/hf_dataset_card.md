---
pretty_name: OpenVoiceLabs Tamil Male and Female Speech Dataset
task_categories:
  - text-to-speech
language:
  - ta
---

# OpenVoiceLabs Tamil Male/Female Speech Dataset

**Status: initialized but empty.** No training recordings or manifests are currently stored in this repository. The training gate must remain blocked until each speaker has at least 5,000 training utterances and 500 held-out validation utterances, with every WAV and source ID passing validation.

## Target voices

- tamil_male: natural Tamil Nadu conversational male speech.
- tamil_female: natural Tamil Nadu conversational female speech.

## Canonical layout

Each speaker has its own reference clip and separate training and validation recordings. Validation examples must never be copied into the training split.

- audio/tamil_male/reference.wav
- audio/tamil_male/train/*.wav
- audio/tamil_male/validation/*.wav
- audio/tamil_female/reference.wav
- audio/tamil_female/train/*.wav
- audio/tamil_female/validation/*.wav
- metadata/tamil_male_train.jsonl
- metadata/tamil_male_validation.jsonl
- metadata/tamil_female_train.jsonl
- metadata/tamil_female_validation.jsonl

Every JSONL row must contain: audio path, exact text transcript, matching ref_audio path, speaker key (tamil_male or tamil_female), source_dataset and source_id.

Example:

{"audio":"audio/tamil_male/train/utt_000001.wav","text":"வணக்கம், எப்படி இருக்கீங்க?","ref_audio":"audio/tamil_male/reference.wav","speaker":"tamil_male","source_dataset":"ai4bharat/Rasa","source_id":"original-recording-id"}

## Candidate source

AI4Bharat Rasa documents separate Tamil Female and Male collections, around 29.94 hours and 26.18 hours respectively, and lists CC-BY-4.0. The dataset is gated; users must accept its Hugging Face access terms before downloading. Preserve required attribution and source identifiers. Do not assume that dataset licensing alone grants rights to imitate an identifiable speaker outside the licensed purpose.

- Rasa dataset and access terms: https://huggingface.co/datasets/ai4bharat/Rasa
- AI4Bharat Indic-TTS Tamil male/female baseline: https://github.com/AI4Bharat/Indic-TTS
- IndicF5 Tamil reference-conditioned benchmark: https://huggingface.co/ai4bharat/IndicF5

## Quality and rights requirements

Use accurate verbatim transcripts, clean speech, no music or overlapping speakers, and keep the Rasa test split separate as validation. Audio may be 48 kHz; the model pipeline must explicitly resample to its required rate. Keep source metadata and preserve attribution.

Default validation thresholds are 5,000 training and 500 validation utterances per speaker; smaller thresholds are allowed only for explicitly marked synthetic smoke tests. The current manifest schema is OpenVoiceLabs' canonical provenance/validation format. It is not a claim that any specific trainer can consume JSONL directly; a model-specific conversion step is required and must be tested before training.

The repository must not declare a final dataset licence until every included source and any additional terms have been reviewed.
