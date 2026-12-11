import json
import re
from pathlib import Path


NOTEBOOK_PATH = Path("research/openvoicelabs-foundation/OpenVoice_M1_Tamil_Baseline_Compare.ipynb")


def _cells():
    notebook = json.loads(NOTEBOOK_PATH.read_text(encoding="utf-8"))
    assert notebook["nbformat"] == 4
    code_cells = [cell for cell in notebook["cells"] if cell["cell_type"] == "code"]
    for cell in code_cells:
        source = cell.get("source", [])
        source = "".join(source) if isinstance(source, list) else source
        compile(source, f"{NOTEBOOK_PATH}:{cell.get('metadata', {}).get('id', 'cell')}", "exec")
    return {
        cell.get("metadata", {}).get("id"): "".join(cell.get("source", []))
        for cell in code_cells
    }


def test_notebook_build_marker_and_isolated_runtime():
    cells = _cells()
    assert "OVL-TAMIL-BASELINE-AUDIT-2026-12-11-R2" in cells["gpu"]
    assert '"uv", "venv", "--seed", "--python", "3.10", VENV' in cells["environment"]
    assert '"uv", "pip", "install", "--python", VENV_PY' in cells["environment"]
    assert 'VENV_PY, "-m", "pip"' not in "\n".join(cells.values())
    assert "torch==2.0.1" in cells["install_tts"]
    assert "torchaudio==2.0.2" in cells["install_tts"]
    assert "tensorboardX==2.5.1" in cells["install_tts"]
    assert "protobuf==3.19.6" in cells["install_tts"]
    assert '"--index-url", "https://pypi.org/simple"' in cells["install_tts"]
    assert '"--extra-index-url", "https://download.pytorch.org/whl/cu118"' in cells["install_tts"]
    assert '"mecab-python3==1.0.5"' in cells["install_tts"]
    assert '"pyworld-prebuilt==0.3.6.post1"' in cells["install_tts"]
    assert '"unidic-lite==1.0.8"' in cells["install_tts"]
    assert '"num2words"' in cells["install_tts"]
    assert "pyworld, MeCab" in cells["install_tts"]
    assert "from num2words import num2words" in cells["install_tts"]
    assert "torch.cuda.is_available()" in cells["install_tts"]
    assert 'torch.version.cuda != "11.8"' in cells["install_tts"]
    assert "from TTS.utils.synthesizer import Synthesizer" in cells["install_tts"]
    assert "torchvision" not in cells["install_tts"]


def test_extraction_cell_is_independent_and_validates_speaker_file():
    cells = _cells()
    extraction = cells["extract_verify"]
    assert "VENV_PY" not in extraction
    assert 'torch.load(FILES["speakers"]' in extraction
    assert 'required_speakers = {"male", "female"}' in extraction
    assert "missing_speakers" in extraction
    assert "archive_set_is_complete" in extraction


def test_inference_registers_and_checks_speaker_mapping():
    cells = _cells()
    inference = cells["inference"]
    assert 'model_args["speakers_file"] = speaker_file_abs' in inference
    assert 'cfg["speakers_file"] = speaker_file_abs' in inference
    assert 'speaker_flag = cfg.get("use_speaker_embedding", False)' in inference
    assert 'model_args["speaker_file"]' not in inference
    assert 'getattr(tts.tts_model, "speaker_manager", None)' in inference
    assert 'for name in ("male", "female")' in inference
    assert 'getattr(tts.tts_model, "emb_g", None)' in inference
    assert "torch.cuda.is_available()" in inference
    assert "sf.info(str(path))" in inference
    assert "Both Tamil speaker previews generated" in inference

    match = re.search("script = r'''(.*?)'''", inference, flags=re.DOTALL)
    assert match, "Embedded Python 3.10 inference script is missing"
    compile(match.group(1), "embedded_tamil_tts_runtime.py", "exec")


def test_rasa_preflight_remains_bounded_and_has_fallback():
    path = Path("research/openvoicelabs-foundation/OpenVoice_M1_Tamil_Male_Female_Preflight.ipynb")
    notebook = json.loads(path.read_text(encoding="utf-8"))
    cells = {cell.get("metadata", {}).get("id"): cell for cell in notebook["cells"]}
    source = "".join(cells["stream_dataset"]["source"])
    assert "if index >= MAX_ROWS" in source
    assert "fallbacks.setdefault" in source
    assert "selected[gender] = fallbacks[gender]" in source
