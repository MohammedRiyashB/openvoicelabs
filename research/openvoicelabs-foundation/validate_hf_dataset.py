#!/usr/bin/env python3
"""Strict pre-training gate for the two-speaker Tamil OpenVoiceLabs dataset."""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from typing import Any

import soundfile as sf
from huggingface_hub import snapshot_download

DATASET_ID = os.getenv("DATASET_ID", "Earthaioa/OpenVoiceLabs-Dataset")
SPEAKERS = ("tamil_male", "tamil_female")
SPLITS = ("train", "validation")


def _safe_file(root: Path, relative: Any, errors: list[str], label: str) -> Path | None:
    if not isinstance(relative, str) or not relative.strip():
        errors.append(f"{label}: expected a non-empty relative path")
        return None
    candidate = Path(relative)
    if candidate.is_absolute():
        errors.append(f"{label}: absolute paths are not allowed: {relative}")
        return None
    resolved = (root / candidate).resolve()
    if root.resolve() not in resolved.parents:
        errors.append(f"{label}: path escapes dataset root: {relative}")
        return None
    if not resolved.is_file():
        errors.append(f"{label}: file does not exist: {relative}")
        return None
    return resolved


def _check_audio(path: Path, errors: list[str], label: str, *, reference: bool = False) -> None:
    try:
        info = sf.info(str(path))
        duration = float(info.duration)
        if info.frames <= 0 or info.samplerate < 16000 or info.samplerate > 96000:
            errors.append(
                f"{label}: invalid frames/sample rate ({info.frames} frames, {info.samplerate} Hz)"
            )
        if info.channels not in (1, 2):
            errors.append(f"{label}: expected mono or stereo audio, got {info.channels} channels")
        lower, upper = (1.0, 20.0) if reference else (0.3, 30.0)
        if not lower <= duration <= upper:
            errors.append(f"{label}: duration {duration:.2f}s outside {lower:.1f}-{upper:.1f}s")
    except Exception as exc:
        errors.append(f"{label}: unreadable audio: {exc}")


def validate_dataset(
    root: Path,
    *,
    min_train: int = 5000,
    min_validation: int = 500,
) -> dict[str, Any]:
    root = Path(root).resolve()
    errors: list[str] = []
    counts: dict[str, dict[str, int]] = {}
    references: dict[str, str] = {}
    source_ids_by_split: dict[tuple[str, str], set[str]] = {}
    seen_audio: set[str] = set()

    if not root.is_dir():
        raise ValueError(f"Dataset root is not a directory: {root}")

    for speaker in SPEAKERS:
        expected_reference = f"audio/{speaker}/reference.wav"
        reference_path = _safe_file(root, expected_reference, errors, f"{speaker} reference")
        if reference_path:
            _check_audio(reference_path, errors, f"{speaker} reference", reference=True)
        references[speaker] = expected_reference
        counts[speaker] = {}

        for split in SPLITS:
            manifest = root / "metadata" / f"{speaker}_{split}.jsonl"
            if not manifest.is_file():
                errors.append(f"Missing metadata/{speaker}_{split}.jsonl")
                counts[speaker][split] = 0
                source_ids_by_split[(speaker, split)] = set()
                continue

            valid_rows = 0
            source_ids: set[str] = set()
            try:
                lines = manifest.read_text(encoding="utf-8").splitlines()
            except Exception as exc:
                errors.append(f"{manifest.relative_to(root)}: cannot read manifest: {exc}")
                counts[speaker][split] = 0
                source_ids_by_split[(speaker, split)] = set()
                continue

            for line_no, raw in enumerate(lines, 1):
                label = f"{manifest.relative_to(root)}:{line_no}"
                if not raw.strip():
                    continue
                try:
                    row = json.loads(raw)
                except json.JSONDecodeError as exc:
                    errors.append(f"{label}: invalid JSON: {exc}")
                    continue
                if not isinstance(row, dict):
                    errors.append(f"{label}: each JSONL row must be an object")
                    continue

                required = ("audio", "text", "ref_audio", "speaker", "source_dataset", "source_id")
                missing = [
                    key for key in required
                    if not isinstance(row.get(key), str) or not row[key].strip()
                ]
                if missing:
                    errors.append(f"{label}: missing/empty fields: {', '.join(missing)}")
                    continue
                if row["speaker"] != speaker:
                    errors.append(f"{label}: speaker must be {speaker}, got {row['speaker']}")
                    continue
                if row["ref_audio"] != expected_reference:
                    errors.append(
                        f"{label}: ref_audio must be {expected_reference}, got {row['ref_audio']}"
                    )
                    continue
                if row["source_dataset"] not in (
                    "ai4bharat/Rasa",
                    "ai4bharat/indicvoices_r",
                ):
                    errors.append(
                        f"{label}: unapproved/unregistered source_dataset {row['source_dataset']!r}"
                    )
                    continue
                if len(row["text"].strip()) > 500:
                    errors.append(f"{label}: transcript exceeds 500 characters")
                    continue

                expected_prefix = f"audio/{speaker}/{split}/"
                if not row["audio"].startswith(expected_prefix):
                    errors.append(f"{label}: audio must be stored under {expected_prefix}")
                    continue
                audio_path = _safe_file(root, row["audio"], errors, f"{label} audio")
                if audio_path:
                    _check_audio(audio_path, errors, f"{label} audio")
                    normalized_audio = audio_path.relative_to(root).as_posix()
                    if normalized_audio in seen_audio:
                        errors.append(f"{label}: duplicate audio path {normalized_audio}")
                    seen_audio.add(normalized_audio)

                source_id = row["source_id"].strip()
                if source_id in source_ids:
                    errors.append(f"{label}: duplicate source_id within {speaker}/{split}: {source_id}")
                source_ids.add(source_id)
                valid_rows += 1

            counts[speaker][split] = valid_rows
            source_ids_by_split[(speaker, split)] = source_ids
            minimum = min_train if split == "train" else min_validation
            if valid_rows < minimum:
                errors.append(
                    f"{speaker}/{split}: {valid_rows} valid examples; need at least {minimum}"
                )

    if references.get("tamil_male") == references.get("tamil_female"):
        errors.append("Male and female reference audio must be separate files.")

    for speaker in SPEAKERS:
        overlap = (
            source_ids_by_split.get((speaker, "train"), set())
            & source_ids_by_split.get((speaker, "validation"), set())
        )
        if overlap:
            examples = ", ".join(sorted(overlap)[:5])
            errors.append(
                f"{speaker}: source_id leakage between train and validation (examples: {examples})"
            )

    if errors:
        raise ValueError("\n".join(errors))

    return {
        "dataset": DATASET_ID,
        "speakers": counts,
        "minimums": {"train": min_train, "validation": min_validation},
        "status": "PASS",
    }


def main() -> int:
    token = os.getenv("HF_TOKEN")
    if not token:
        print("DATASET PREFLIGHT: BLOCKED — HF_TOKEN is not configured")
        return 2
    try:
        root = Path(
            snapshot_download(
                repo_id=DATASET_ID,
                repo_type="dataset",
                token=token,
            )
        )
        report = validate_dataset(
            root,
            min_train=int(os.getenv("MIN_TRAIN_PER_SPEAKER", "5000")),
            min_validation=int(os.getenv("MIN_VALIDATION_PER_SPEAKER", "500")),
        )
    except Exception as exc:
        print("DATASET PREFLIGHT: BLOCKED")
        print(str(exc))
        return 2
    print("DATASET PREFLIGHT: PASS")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
