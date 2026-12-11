import json
from pathlib import Path


def test_tamil_preflight_notebook_is_valid_and_not_a_training_launcher() -> None:
    path = Path("research/openvoicelabs-foundation/OpenVoice_M1_Tamil_Male_Female_Preflight.ipynb")
    notebook = json.loads(path.read_text(encoding="utf-8"))
    assert notebook["nbformat"] == 4
    assert len(notebook["cells"]) >= 8

    source = []
    for cell in notebook["cells"]:
        cell_source = cell.get("source", [])
        if isinstance(cell_source, list):
            cell_source = "".join(cell_source)
        if cell.get("cell_type") == "code":
            cleaned = "\n".join(
                line for line in cell_source.splitlines()
                if not line.lstrip().startswith("%")
            )
            compile(cleaned, f"{path}:{cell.get('metadata', {}).get('id', 'cell')}", "exec")
        source.append(cell_source)

    all_source = "\n".join(source)
    assert "ai4bharat/IndicF5" in all_source
    assert "ai4bharat/Rasa" in all_source
    assert "OpenVoice M1" in all_source
    assert "sft_12hz.py" not in all_source
    assert "prepare_data.py" not in all_source
