"""Load and validate the model configuration."""
from __future__ import annotations
import json
from pathlib import Path
from typing import Any

CONFIG_PATH = Path(__file__).resolve().parents[2] / "configs" / "model_config.json"

def load_config(path: str | Path = CONFIG_PATH) -> dict[str, Any]:
    with Path(path).open("r", encoding="utf-8") as handle:
        config = json.load(handle)
    if config.get("model_name") != "OpenVoiceLabs-Foundation":
        raise ValueError("Unexpected model_name")
    if not isinstance(config.get("sample_rate"), int) or config["sample_rate"] <= 0:
        raise ValueError("sample_rate must be positive")
    return config

if __name__ == "__main__":
    print(json.dumps(load_config(), indent=2))
