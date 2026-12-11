# Tamil model decision — 11 December 2026

## First baseline to evaluate

Use AI4Bharat Indic-TTS as the first Tamil Nadu male/female baseline benchmark. Its official inference documentation explicitly lists Tamil's native region as Tamil Nadu and both male/female speakers. The repository describes FastPitch + HiFi-GAN systems trained jointly with male/female speakers. The Tamil release asset is ta.zip (~1.52 GB).

The official inference sample selects speaker_name=male or speaker_name=female from one Tamil multi-speaker checkpoint. This directly matches the requested voice selector.

The upstream repository is MIT-licensed. Before public or commercial redistribution of derived checkpoint weights, inspect the specific checkpoint and dataset notices in the downloaded release and preserve all applicable attribution. Do not assume the code licence alone resolves every model-data term.

## Second benchmark

Keep AI4Bharat IndicF5 as a second reference-conditioned Tamil benchmark. Its inference API accepts target text, a reference audio clip, and the exact transcript for that clip. This may sound more natural or offer better voice similarity, but actual voice outputs must be compared by native listeners before a final selection.

The public IndicF5 finetune_cli.py has a --pretrain argument, but the code that loads the pre-trained checkpoint is commented out. Do not run that script as an IndicF5 fine-tuner as-is.

## Data candidate

AI4Bharat Rasa is the primary candidate source for additional Tamil male/female training recordings, subject to gated access and licence terms. Its card documents Tamil Female 29.94 h / 19,871 utterances and Tamil Male 26.18 h / 16,790 utterances, CC-BY-4.0. Keep attribution and source identifiers; use the test split for held-out evaluation.

## Archived experiment

Do not continue the Qwen3-TTS notebook for Tamil. Tamil is not in the official Qwen3-TTS supported-language list, and the documented current fine-tuning recipe is single-speaker. The 0.6B Base snapshot remains an archived non-Tamil experiment in the Foundation repository.

## Fine-tuning direction (not yet cleared to run)

Indic-TTS main.py exposes a pretrained_checkpoint_path option and partially copies matching tensor weights into a FastPitch model. This is a more promising initialization path than the current public IndicF5 fine-tuning CLI. Before training we must verify:
1. exact Tamil FastPitch and HiFi-GAN checkpoint contents;
2. checkpoint speaker-ID mapping for male/female;
3. FastPitch model/config dimensions and copied/missed tensors;
4. dataset conversion to wavs-22k plus metadata_train.csv / metadata_test.csv;
5. small-batch T4 memory use and successful checkpoint reload/inference.

The upstream TTS/Trainer stack requires Python below 3.11, so use a dedicated Python 3.10 virtual environment and do not replace Colab's system CUDA packages.

## Release gates

1. Both male and female baseline outputs are generated from the published Tamil checkpoint.
2. A Tamil-native listener approves pronunciation, naturalness and pacing.
3. Training data are legally cleared, balanced, and held-out IDs are disjoint.
4. Fine-tuning is verified on a small subset, preserving the original speaker mapping.
5. A short GPU run yields a checkpoint that reloads and passes held-out tests.
6. Only then may OpenVoice M1 be called trained or published.
