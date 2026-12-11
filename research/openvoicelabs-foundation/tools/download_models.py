#!/usr/bin/env python3
"""Download the approved OpenVoiceLabs research checkpoints to persistent storage.

Run in Google Colab after mounting Google Drive and authenticating to Hugging Face.
Orpheus is gated: accept its model access terms on Hugging Face first.
"""
from pathlib import Path
from huggingface_hub import snapshot_download

ROOT = Path("/content/drive/MyDrive/OpenVoiceLabs-Models")

MODELS = [
    {
        "name": "qwen3-tts-0.6b-base",
        "repo_id": "Qwen/Qwen3-TTS-12Hz-0.6B-Base",
        "revision": "5d83992436eae1d760afd27aff78a71d676296fc",
        "allow_patterns": [
            "README.md", "config.json", "generation_config.json",
            "merges.txt", "model.safetensors", "preprocessor_config.json",
            "speech_tokenizer/**", "tokenizer_config.json", "vocab.json",
        ],
    },
    {
        "name": "chatterbox-multilingual-v3",
        "repo_id": "ResembleAI/chatterbox",
        "revision": "5bb1f6ee58e50c3b8d408bc82a6d3740c2db6e18",
        # Safetensors V3 inference weights only; skip duplicate .pt checkpoints
        # and older model versions to avoid wasting storage.
        "allow_patterns": [
            "README.md", "s3gen_v3.safetensors", "t3_mtl23ls_v3.safetensors",
            "ve.safetensors", "mtl_tokenizer.json",
            "grapheme_mtl_merged_expanded_v1.json", "Cangjie5_TC.json",
            "tokenizer.json",
        ],
    },
    {
        "name": "kokoro-82m",
        "repo_id": "hexgrad/Kokoro-82M",
        "revision": "f3ff3571791e39611d31c381e3a41a3af07b4987",
        "allow_patterns": [
            "README.md", "config.json", "kokoro-v1_0.pth", "voices/*.pt",
        ],
    },
    {
        "name": "orpheus-3b-0.1-ft",
        "repo_id": "canopylabs/orpheus-3b-0.1-ft",
        "revision": "4206a56e5a68cf6cf96900a8a78acd3370c02eb6",
        # Inference weights and tokenizer only; deliberately exclude optimizer,
        # FSDP training snapshots, RNG and trainer state (tens of GB).
        "allow_patterns": [
            "README.md", "config.json", "generation_config.json",
            "model-*.safetensors", "model.safetensors.index.json",
            "special_tokens_map.json", "tokenizer.json", "tokenizer_config.json",
        ],
    },
]

def main():
    ROOT.mkdir(parents=True, exist_ok=True)
    for model in MODELS:
        target = ROOT / model["name"]
        print(f"\n=== Downloading {model['repo_id']} to {target} ===", flush=True)
        try:
            path = snapshot_download(
                repo_id=model["repo_id"],
                repo_type="model",
                revision=model["revision"],
                allow_patterns=model["allow_patterns"],
                local_dir=str(target),
            )
            print(f"READY: {path}", flush=True)
        except Exception as exc:
            print(f"FAILED: {model['repo_id']}: {type(exc).__name__}: {exc}", flush=True)
            if model["name"] == "orpheus-3b-0.1-ft":
                print("Orpheus may require you to accept the model access conditions and authenticate.", flush=True)
    print(f"\nDownload root: {ROOT}", flush=True)

if __name__ == "__main__":
    main()
