# Model downloads (Colab + Google Drive)

This project does not download multi-gigabyte weights into GitHub. Use the downloader to place inference checkpoints in persistent Google Drive storage.

## Included checkpoints

- Qwen3-TTS 0.6B Base — public, Apache-2.0; pinned to a specific Hub commit.
- Chatterbox Multilingual V3 — public, MIT; downloads the V3 safetensors inference files only (not duplicate older .pt checkpoints).
- Kokoro 82M — public, Apache-2.0; downloads the model and voice files.
- Orpheus 3B fine-tuned — Apache-2.0 model card but gated access; you must first visit the model page, accept its access conditions, and authenticate. The script downloads inference shards/tokenizer only, excluding optimizer and trainer snapshots.

The script pins the exact revisions audited on 2026-12-11. Re-audit licenses and cards before redistribution or hosted use.

## Run from Android using Google Colab

1. Open https://colab.research.google.com/ and create a notebook.
2. Mount Google Drive:
   ```python
   from google.colab import drive
   drive.mount('/content/drive')
   ```
3. Install the downloader dependency:
   ```python
   !pip -q install -U huggingface_hub
   ```
4. If you want Orpheus, first open https://huggingface.co/canopylabs/orpheus-3b-0.1-ft while signed in, request/accept access, then authenticate in Colab:
   ```python
   from huggingface_hub import notebook_login
   notebook_login()
   ```
   Public models can be downloaded without a token; authentication is needed for gated Orpheus.
5. Run:
   ```python
   !wget -q https://raw.githubusercontent.com/MohammedRiyashB/openvoicelabs/main/research/openvoicelabs-foundation/tools/download_models.py -O download_models.py
   !python download_models.py
   ```

## Storage planning

Approximate selected inference payload:
- Qwen3-TTS 0.6B Base: ~2.5 GB
- Chatterbox Multilingual V3: ~3.2 GB
- Kokoro 82M plus voices: ~0.36 GB
- Orpheus 3B inference checkpoint: ~15.1 GB

Total with Orpheus: about 21.2 GB, plus small metadata/cache overhead. Ensure Google Drive has enough free space. A CPU runtime is sufficient to download; GPU is not needed for this step. Training/inference later will require suitable compute.

## Important

- This is a download utility, not a training script.
- It does not merge model weights.
- Orpheus may fail until access is granted.
- The files remain in your Google Drive after the Colab runtime ends.
- Never upload private Hugging Face tokens to GitHub or commit them into this repository.
