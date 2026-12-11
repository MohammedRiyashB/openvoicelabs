# Tamil baseline notebook — deep logic audit

Audit date: 2026-12-11  
Notebook build: OVL-TAMIL-BASELINE-AUDIT-2026-12-11-R2

## Scope

Reviewed the complete OpenVoice M1 Tamil baseline notebook, its automated contract tests, and the pinned upstream implementations:
- AI4Bharat Indic-TTS inference README and sample.
- AI4Bharat Indic-TTS model/training source.
- Pinned gokulkarthik/TTS Synthesizer, ForwardTTS and SpeakerManager.
- Pinned gokulkarthik/Trainer setup metadata and requirements.

## Findings and changes

### 1. Stale Colab copies caused the reported NameError

The error traceback referenced an extraction cell that launched a subprocess using VENV_PY before that variable had been defined. That was no longer the current extraction-cell design in the repository. The old Colab tab/runtime was executing stale source.

The updated notebook prints a unique build ID in its first cell. The extraction cell inspects the speaker file using Colab's already imported PyTorch and does not depend on VENV_PY. The inference cell reconstructs VENV_PY locally before launching the isolated interpreter.

### 2. Speaker-map loading needed a real config fix

The pinned Coqui implementation constructs the FastPitch SpeakerManager from config. SpeakerManager.init_from_config reads model_args.speakers_file (or its top-level config fallback). The Synthesizer tts_speakers_file constructor argument is not, by itself, the path used by SpeakerManager.init_from_config to read the speaker IDs.

The updated inference cell:
1. Reads the actual extracted FastPitch config.
2. Checks the FastPitchConfig root use_speaker_embedding flag is enabled.
3. Sets both the known top-level speakers_file field and model_args.speakers_file to the extracted speakers.pth path in a temporary runtime config. This matters because FastPitchConfig copies the top-level multi-speaker fields into model_args during configuration construction.
4. Loads the FastPitch and HiFi-GAN checkpoints with the pinned Synthesizer.
4. Asserts the loaded SpeakerManager contains male and female and that the loaded map exactly matches speakers.pth.
5. Asserts the FastPitch emb_g speaker embedding exists and each selected ID is within its row range.

### 3. The GPU check was happening in the wrong interpreter

The notebook uses a separate Python 3.10 environment because the pinned legacy Coqui TTS fork refuses Python 3.11 or newer. Checking CUDA only in Colab's default interpreter did not prove that the isolated Python 3.10 environment could access the GPU.

The updated install step imports TTS and explicitly asserts CUDA visibility inside the isolated interpreter that performs checkpoint loading and synthesis.

### 4. Static CI was not runtime inference

Previous tests compiled notebook cells and inspected text markers. They could not prove that packages install, checkpoints load, the speaker map resolves, or audio is generated.

The updated notebook adds runtime gates for:
- Python 3.10 and pinned TTS imports.
- CUDA visibility inside the isolated runtime.
- The existence and validity of both speaker IDs.
- The loaded speaker manager and speaker-embedding row range.
- Non-empty finite audio arrays and plausible duration.
- WAV file creation and reopening with the expected sample rate and frames.

GitHub CI remains a static code/contract test. The GPU/audio gates pass only after an actual Colab run.

### 5. Additional import-time dependencies found by tracing the full import tree

The pinned `TTS.utils.audio` module imports `pyworld` at module import time. The pinned `TTS.tts.utils.text.phonemizers` package imports the Japanese phonemizer module, which imports `MeCab` and `num2words` even though this Tamil checkpoint does not use Japanese phonemization. The previous runtime list omitted these packages, so the first Synthesizer import could still fail before checkpoint loading.

The updated runtime dependency list now includes:
- `pyworld-prebuilt==0.3.6.post1` (prebuilt Linux wheels with the `pyworld` import/API expected by this inference stack),
- `mecab-python3==1.0.5`,
- `unidic-lite==1.0.8`,
- `num2words`.

The isolated-environment smoke test explicitly imports `pyworld`, `MeCab`, and `num2words` before the checkpoint-download stage. The notebook contract test now protects these required imports and pins.

The first clean Python 3.10 CI runtime attempts reproduced a build failure in legacy `pyworld==0.2.10` on current setuptools, including when build isolation was disabled. The project therefore uses `pyworld-prebuilt==0.3.6.post1`; its upstream project documents that it provides the same `import pyworld` interface, and its PyPI release lists CPython 3.10 manylinux wheels. The CPU runtime workflow checks this import before downloading the checkpoint.

### 6. PyTorch index resolution

The CUDA PyTorch install now keeps PyPI as the default package index and adds the official CUDA 11.8 wheel index as an extra index. This lets uv resolve the pinned PyTorch CUDA builds while still finding their ordinary Python dependencies from PyPI. The package pair remains Torch 2.0.1 / TorchAudio 2.0.2, as required by the legacy baseline stack.

### 5. Dependency cleanup

The TTS fork requires Python <3.11. The notebook preserves Colab's system PyTorch and installs the legacy stack in its own Python 3.10 environment. It uses matching Torch 2.0.1 / TorchAudio 2.0.2 CUDA 11.8 wheels. torchvision was removed because the baseline inference code does not import or use it. tensorboardX is pinned to 2.5.1 alongside protobuf 3.19.6 to respect the pinned Trainer requirement protobuf <3.20. Training-only optional dependencies are not installed for this inference-only notebook.

### 7. Checkpoint reuse and file validation

The notebook checks the exact expected Tamil archive size, keeps the archive if already valid, checks ZIP paths before extraction, and skips extraction when all five required non-empty model/config files are already present. It validates the speaker file before model construction.

## Confirmed from upstream source

- AI4Bharat's inference documentation lists Tamil's native region as Tamil Nadu and provides male/female speakers.
- Its Tamil sample initializes FastPitch with speakers.pth plus the HiFi-GAN vocoder.
- The pinned Coqui Synthesizer accepts speaker_name and maps it through SpeakerManager.ids.
- The pinned ForwardTTS creates its speaker embedding from the loaded speaker manager.
- The notebook is a baseline inference test. It does not fine-tune, train, or publish OpenVoice M1.

## Remaining unverified item

No interactive Colab T4 kernel is available to this audit session. The updated notebook has not been executed against the user's live Colab runtime and the 1.52 GB checkpoint in this session. A successful static CI run cannot prove successful GPU inference or Tamil voice quality. The notebook must finish both synthesis cells and generate/reopen both WAV files before runtime success can be claimed.
