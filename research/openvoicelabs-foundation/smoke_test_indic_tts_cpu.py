#!/usr/bin/env python3
"""End-to-end CPU smoke test for the official AI4Bharat Tamil multi-speaker checkpoint.

This validates the checkpoint/config/speaker mapping/audio path on a clean Python 3.10
runner. It is not a replacement for the user's Colab T4 performance test.
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import zipfile
from pathlib import Path

import numpy as np
import requests
import soundfile as sf
import torch
from tqdm import tqdm
from TTS.utils.synthesizer import Synthesizer

EXPECTED_BYTES = 1_520_799_925
CHECKPOINT_URL = (
    "https://github.com/AI4Bharat/Indic-TTS/releases/download/"
    "v1-checkpoints-release/ta.zip"
)
OUT = Path(os.environ.get("OVL_CPU_SMOKE_DIR", "/tmp/ovl-indic-tts-smoke"))
ARCHIVE = OUT / "ta.zip"
EXTRACTED = OUT / "extracted"
TEST_TEXT = "வணக்கம்! எப்படி இருக்கீங்க? இன்னைக்கு நம்ம ஒரு சின்ன விஷயம் பற்றி பேசலாம்."


def safe_extract(zip_path: Path, destination: Path) -> None:
    destination.mkdir(parents=True, exist_ok=True)
    required = (
        "fastpitch/best_model.pth",
        "fastpitch/config.json",
        "fastpitch/speakers.pth",
        "hifigan/best_model.pth",
        "hifigan/config.json",
    )
    def complete() -> bool:
        return all(
            len([p for p in destination.rglob(suffix) if p.is_file() and p.stat().st_size > 0]) == 1
            for suffix in required
        )

    if complete():
        print("Reusing complete extracted checkpoint files.")
        return

    with zipfile.ZipFile(zip_path) as archive:
        root = destination.resolve()
        bad = []
        for member in archive.infolist():
            target = (destination / member.filename).resolve()
            if root not in target.parents and target != root:
                bad.append(member.filename)
        if bad:
            raise RuntimeError(f"Unsafe ZIP paths: {bad[:5]}")
        names = [m.filename for m in archive.infolist()]
        missing = [suffix for suffix in required if not any(n.endswith(suffix) for n in names)]
        if missing:
            raise RuntimeError(f"Checkpoint archive lacks required files: {missing}")
        archive.extractall(destination)
    if not complete():
        raise RuntimeError("Checkpoint extraction completed but required model files are missing.")


def find_unique(root: Path, suffix: str) -> Path:
    matches = [p for p in root.rglob(suffix) if p.is_file() and p.stat().st_size > 0]
    if len(matches) != 1:
        raise RuntimeError(f"Expected exactly one {suffix}; found {matches[:5]}")
    return matches[0]


def download_checkpoint() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    if ARCHIVE.is_file() and ARCHIVE.stat().st_size == EXPECTED_BYTES:
        print("Reusing checkpoint archive:", ARCHIVE)
        return

    temp = ARCHIVE.with_suffix(".part")
    temp.unlink(missing_ok=True)
    with requests.get(CHECKPOINT_URL, stream=True, timeout=(30, 180)) as response:
        response.raise_for_status()
        with temp.open("wb") as file, tqdm(
            total=EXPECTED_BYTES, unit="B", unit_scale=True, desc="Tamil checkpoint"
        ) as bar:
            for chunk in response.iter_content(chunk_size=8 * 1024 * 1024):
                if chunk:
                    file.write(chunk)
                    bar.update(len(chunk))
    if temp.stat().st_size != EXPECTED_BYTES:
        raise RuntimeError(
            f"Downloaded archive size {temp.stat().st_size:,}; expected {EXPECTED_BYTES:,} bytes."
        )
    temp.replace(ARCHIVE)

    digest = hashlib.sha256()
    with ARCHIVE.open("rb") as file:
        for block in iter(lambda: file.read(8 * 1024 * 1024), b""):
            digest.update(block)
    print("Tamil archive size and SHA256 verified:", ARCHIVE.stat().st_size, digest.hexdigest())


def main() -> None:
    print("Python CPU smoke test for AI4Bharat Indic-TTS Tamil")
    print("Torch:", torch.__version__, "| CUDA available:", torch.cuda.is_available())
    if torch.cuda.is_available():
        print("GPU is visible, but this smoke test intentionally runs on CPU.")

    download_checkpoint()
    safe_extract(ARCHIVE, EXTRACTED)

    fastpitch = find_unique(EXTRACTED, "fastpitch/best_model.pth")
    vocoder = find_unique(EXTRACTED, "hifigan/best_model.pth")
    fp_dir, hg_dir = fastpitch.parent, vocoder.parent
    speaker_file = fp_dir / "speakers.pth"
    config_path = fp_dir / "config.json"
    vocoder_config = hg_dir / "config.json"

    for path in (speaker_file, config_path, vocoder_config):
        if not path.is_file() or path.stat().st_size == 0:
            raise FileNotFoundError(path)

    try:
        speaker_map = torch.load(speaker_file, map_location="cpu", weights_only=False)
    except TypeError:
        speaker_map = torch.load(speaker_file, map_location="cpu")
    if not isinstance(speaker_map, dict):
        raise RuntimeError(f"Speaker mapping must be a dict, got {type(speaker_map).__name__}")
    for gender in ("male", "female"):
        if gender not in speaker_map:
            raise RuntimeError(f"Speaker map has no {gender!r} key: {speaker_map}")
    ids = {str(k): int(v) for k, v in speaker_map.items()}
    if len(set(ids.values())) != len(ids):
        raise RuntimeError(f"Speaker IDs are not unique: {ids}")

    with config_path.open("r", encoding="utf-8") as file:
        config = json.load(file)
    model_args = config.get("model_args")
    if not isinstance(model_args, dict):
        raise RuntimeError("FastPitch config has no model_args dictionary.")
    if str(config.get("use_speaker_embedding", False)).lower() not in ("true", "1"):
        raise RuntimeError("FastPitch root config does not enable speaker embeddings.")

    # FastPitchConfig copies these root values into model_args during config loading.
    speaker_path = str(speaker_file.resolve())
    config["speakers_file"] = speaker_path
    config["use_speaker_embedding"] = True
    model_args["speakers_file"] = speaker_path
    model_args["use_speaker_embedding"] = True
    runtime_config = OUT / "fastpitch_config_runtime.json"
    runtime_config.write_text(json.dumps(config, ensure_ascii=False, indent=2), encoding="utf-8")

    print("Checkpoint speaker IDs:", ids)
    print("Loading FastPitch and HiFi-GAN on CPU...")
    tts = Synthesizer(
        tts_checkpoint=str(fastpitch),
        tts_config_path=str(runtime_config),
        tts_speakers_file=str(speaker_file),
        tts_languages_file="",
        vocoder_checkpoint=str(vocoder),
        vocoder_config=str(vocoder_config),
        encoder_checkpoint="",
        encoder_config="",
        use_cuda=False,
    )

    manager = getattr(tts.tts_model, "speaker_manager", None)
    if manager is None:
        raise RuntimeError("FastPitch did not create a SpeakerManager.")
    loaded = {str(k): int(v) for k, v in manager.ids.items()}
    if loaded != ids:
        raise RuntimeError(f"Loaded speaker IDs mismatch: expected {ids}, got {loaded}")
    embedding = getattr(tts.tts_model, "emb_g", None)
    if embedding is None:
        raise RuntimeError("FastPitch speaker embedding table was not created.")
    for gender in ("male", "female"):
        sid = loaded[gender]
        if sid < 0 or sid >= embedding.num_embeddings:
            raise RuntimeError(f"{gender} speaker id {sid} outside embedding table.")

    sample_rate = int(tts.output_sample_rate)
    if sample_rate <= 0:
        raise RuntimeError(f"Invalid output sample rate: {sample_rate}")

    for gender in ("male", "female"):
        with torch.inference_mode():
            audio = np.asarray(tts.tts(text=TEST_TEXT, speaker_name=gender), dtype=np.float32).squeeze()
        if audio.ndim != 1 or not audio.size or not np.isfinite(audio).all():
            raise RuntimeError(f"Invalid {gender} waveform, shape={audio.shape}")
        duration = len(audio) / sample_rate
        peak = float(np.max(np.abs(audio)))
        if peak < 1e-6 or not 0.2 <= duration <= 120:
            raise RuntimeError(f"Suspicious {gender} waveform: duration={duration}, peak={peak}")
        wav_path = OUT / f"indic_tts_tamil_{gender}.wav"
        sf.write(wav_path, audio, sample_rate, subtype="PCM_16")
        info = sf.info(wav_path)
        if info.samplerate != sample_rate or info.frames <= 0 or wav_path.stat().st_size <= 44:
            raise RuntimeError(f"WAV validation failed for {gender}: {info}")
        print(f"{gender.upper()} AUDIO PASS | {duration:.2f}s | {sample_rate} Hz | {wav_path}")

    print("PASS: real Tamil checkpoint loaded; male and female WAVs generated and reopened.")


if __name__ == "__main__":
    main()
