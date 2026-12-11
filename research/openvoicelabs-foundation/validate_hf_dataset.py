#!/usr/bin/env python3
"""Validate OpenVoiceLabs HF dataset before any training job is allowed."""
import json
import os
import sys
from pathlib import Path
from huggingface_hub import snapshot_download
import soundfile as sf

DATASET_ID = os.getenv("DATASET_ID", "Earthaioa/OpenVoiceLabs-Dataset")
ROOT = Path(snapshot_download(repo_id=DATASET_ID, repo_type="dataset", token=os.getenv("HF_TOKEN")))
SPLITS = ("train", "validation")
errors = []
counts = {}

for split in SPLITS:
    manifest = ROOT / "metadata" / f"{split}.jsonl"
    if not manifest.is_file():
        errors.append(f"Missing metadata/{split}.jsonl")
        continue
    rows = []
    for line_no, raw in enumerate(manifest.read_text(encoding="utf-8").splitlines(), 1):
        if not raw.strip():
            continue
        try:
            row = json.loads(raw)
        except json.JSONDecodeError as exc:
            errors.append(f"{manifest.name}:{line_no}: invalid JSON: {exc}")
            continue
        if not all(isinstance(row.get(k), str) and row[k].strip() for k in ("audio", "text", "ref_audio")):
            errors.append(f"{manifest.name}:{line_no}: audio, text and ref_audio are required")
            continue
        for key in ("audio", "ref_audio"):
            path = (ROOT / row[key]).resolve()
            if ROOT.resolve() not in path.parents or not path.is_file():
                errors.append(f"{manifest.name}:{line_no}: missing or unsafe {key} path: {row[key]}")
                continue
            try:
                info = sf.info(str(path))
                if info.frames <= 0 or info.samplerate <= 0:
                    errors.append(f"{manifest.name}:{line_no}: invalid audio: {row[key]}")
            except Exception as exc:
                errors.append(f"{manifest.name}:{line_no}: unreadable audio {row[key]}: {exc}")
        rows.append(row)
    counts[split] = len(rows)

if not counts.get("train", 0):
    errors.append("Training split is empty.")
if not counts.get("validation", 0):
    errors.append("Validation split is empty.")

if errors:
    print("DATASET PREFLIGHT: BLOCKED")
    for item in errors:
        print(" -", item)
    sys.exit(2)

print("DATASET PREFLIGHT: PASS")
print(json.dumps({"dataset": DATASET_ID, "examples": counts}, indent=2))
