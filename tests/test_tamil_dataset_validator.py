import importlib.util
import json
from pathlib import Path

import numpy as np
import pytest
import soundfile as sf

SOURCE = Path("research/openvoicelabs-foundation/validate_hf_dataset.py")
SPEC = importlib.util.spec_from_file_location("openvoicelabs_validator", SOURCE)
assert SPEC and SPEC.loader
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)
validate_dataset = MODULE.validate_dataset


def write_wav(path: Path, seconds: float = 2.0) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    sample_rate = 24000
    t = np.arange(int(sample_rate * seconds), dtype=np.float32) / sample_rate
    audio = 0.08 * np.sin(2 * np.pi * 220 * t)
    sf.write(path, audio, sample_rate)


def make_dataset(root: Path) -> None:
    for speaker in ("tamil_male", "tamil_female"):
        reference = f"audio/{speaker}/reference.wav"
        write_wav(root / reference, 4.0)
        train_audio = f"audio/{speaker}/train/train_001.wav"
        val_audio = f"audio/{speaker}/validation/val_001.wav"
        write_wav(root / train_audio)
        write_wav(root / val_audio)
        rows = {
            "train": [{
                "audio": train_audio,
                "text": "வணக்கம், எப்படி இருக்கீங்க?",
                "ref_audio": reference,
                "speaker": speaker,
                "source_dataset": "ai4bharat/Rasa",
                "source_id": f"{speaker}-train-001",
            }],
            "validation": [{
                "audio": val_audio,
                "text": "இன்று நல்ல நாள்.",
                "ref_audio": reference,
                "speaker": speaker,
                "source_dataset": "ai4bharat/Rasa",
                "source_id": f"{speaker}-validation-001",
            }],
        }
        (root / "metadata").mkdir(parents=True, exist_ok=True)
        for split, items in rows.items():
            path = root / "metadata" / f"{speaker}_{split}.jsonl"
            path.write_text(
                "\n".join(json.dumps(item, ensure_ascii=False) for item in items) + "\n",
                encoding="utf-8",
            )


def test_valid_two_speaker_dataset_passes_with_explicit_smoke_threshold(tmp_path: Path) -> None:
    make_dataset(tmp_path)
    report = validate_dataset(tmp_path, min_train=1, min_validation=1)
    assert report["status"] == "PASS"
    assert report["speakers"]["tamil_male"]["train"] == 1
    assert report["speakers"]["tamil_female"]["validation"] == 1


def test_default_thresholds_block_too_small_dataset(tmp_path: Path) -> None:
    make_dataset(tmp_path)
    with pytest.raises(ValueError, match="need at least 5000"):
        validate_dataset(tmp_path)


def test_missing_manifest_is_blocked(tmp_path: Path) -> None:
    make_dataset(tmp_path)
    (tmp_path / "metadata" / "tamil_male_train.jsonl").unlink()
    with pytest.raises(ValueError, match="Missing metadata/tamil_male_train.jsonl"):
        validate_dataset(tmp_path, min_train=1, min_validation=1)


def test_train_validation_source_leakage_is_blocked(tmp_path: Path) -> None:
    make_dataset(tmp_path)
    path = tmp_path / "metadata" / "tamil_male_validation.jsonl"
    row = json.loads(path.read_text(encoding="utf-8"))
    row["source_id"] = "tamil_male-train-001"
    path.write_text(json.dumps(row, ensure_ascii=False) + "\n", encoding="utf-8")
    with pytest.raises(ValueError, match="source_id leakage"):
        validate_dataset(tmp_path, min_train=1, min_validation=1)


def test_path_traversal_is_blocked(tmp_path: Path) -> None:
    make_dataset(tmp_path)
    path = tmp_path / "metadata" / "tamil_male_train.jsonl"
    row = json.loads(path.read_text(encoding="utf-8"))
    row["audio"] = "audio/tamil_male/train/../../../../outside.wav"
    path.write_text(json.dumps(row, ensure_ascii=False) + "\n", encoding="utf-8")
    with pytest.raises(ValueError):
        validate_dataset(tmp_path, min_train=1, min_validation=1)
