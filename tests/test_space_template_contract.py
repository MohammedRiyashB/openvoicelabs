from pathlib import Path
import yaml


def test_space_app_sources_compile_and_explain_language_limits() -> None:
    qwen = Path("spaces/openvoicelabs-qwen/app.py").read_text(encoding="utf-8")
    chatterbox = Path("spaces/openvoicelabs-tts/app.py").read_text(encoding="utf-8")
    compile(qwen, "spaces/openvoicelabs-qwen/app.py", "exec")
    compile(chatterbox, "spaces/openvoicelabs-tts/app.py", "exec")
    assert "Tamil is not supported" in qwen
    assert "Tamil is not supported" in chatterbox
    assert "instruction" not in qwen.casefold()
    assert "ab55923c27757c90cfcc407baa57dc25a7d25217" in chatterbox
    assert "master" not in chatterbox


def test_space_workflows_are_valid_yaml_and_use_consistent_variable_names() -> None:
    for name in (
        ".github/workflows/deploy-openvoicelabs-spaces.yml",
        ".github/workflows/openvoicelabs-hf-spaces.yml",
        ".github/workflows/diagnose-hf-spaces.yml",
    ):
        text = Path(name).read_text(encoding="utf-8")
        yaml.safe_load(text)
        assert "HF_SPACE_QWEN" in text
        assert "HF_SPACE_QWE:" not in text
