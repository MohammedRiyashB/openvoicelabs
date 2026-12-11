import json
from pathlib import Path


def test_indic_tts_notebook_is_valid_and_installs_without_pip_bootstrap() -> None:
    path = Path("research/openvoicelabs-foundation/OpenVoice_M1_Tamil_Baseline_Compare.ipynb")
    notebook = json.loads(path.read_text(encoding="utf-8"))
    assert notebook["nbformat"] == 4
    code_cells = [cell for cell in notebook["cells"] if cell["cell_type"] == "code"]
    assert len(code_cells) >= 7
    all_code = []
    for cell in code_cells:
        source = cell.get("source", [])
        source = "".join(source) if isinstance(source, list) else source
        compile(source, f"{path}:{cell.get('metadata', {}).get('id', 'cell')}", "exec")
        all_code.append(source)
    joined = "\n".join(all_code)
    assert "AI4Bharat/Indic-TTS" in joined
    assert "speaker_name=gender" in joined
    assert "male" in joined and "female" in joined
    assert "cu118" in joined
    assert "TTS_REPO" in joined
    assert '"--seed"' in joined
    assert '"uv", "pip", "install", "--python", VENV_PY' in joined
    assert 'VENV_PY, "-m", "pip"' not in joined
    assert "torchvision==0.15.2" in joined


def test_rasa_preflight_is_bounded_and_has_fallback() -> None:
    path = Path("research/openvoicelabs-foundation/OpenVoice_M1_Tamil_Male_Female_Preflight.ipynb")
    notebook = json.loads(path.read_text(encoding="utf-8"))
    cells = {cell.get("metadata", {}).get("id"): cell for cell in notebook["cells"]}
    source = "".join(cells["stream_dataset"]["source"])
    assert "if index >= MAX_ROWS" in source
    assert "fallbacks.setdefault" in source
    assert "selected[gender] = fallbacks[gender]" in source
