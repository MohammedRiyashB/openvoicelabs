"""OpenVoiceLabs public ACE-Step 1.5 ZeroGPU API Space.

The website calls this Space anonymously through the Render backend. Keep all
browser-facing authentication and job ownership in the backend, not here.
"""
from __future__ import annotations

import os
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

os.environ["GRADIO_ANALYTICS_ENABLED"] = "False"
os.environ["TOKENIZERS_PARALLELISM"] = "false"
os.environ["TORCHAUDIO_USE_TORCHCODEC"] = "0"
os.environ["SERVICE_MODE_DIT_MODEL"] = "acestep-v15-turbo"
os.environ["SERVICE_MODE_DIT_MODEL_2"] = ""
os.environ["SERVICE_MODE_LM_MODEL"] = "acestep-5Hz-lm-0.6B"

for proxy_name in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY"):
    os.environ.pop(proxy_name, None)

# Keep the upstream model implementation intact and fetch it during build/startup.
UPSTREAM = Path("/tmp/ACE-Step-1.5")
if not (UPSTREAM / "acestep" / "handler.py").is_file():
    subprocess.run(
        [
            "git",
            "clone",
            "--depth",
            "1",
            "https://github.com/ACE-Music/ACE-Step-1.5.git",
            str(UPSTREAM),
        ],
        check=True,
    )

sys.path.insert(0, str(UPSTREAM / "acestep" / "third_parts" / "nano-vllm"))
sys.path.insert(0, str(UPSTREAM))

# Import spaces before torch: this is required for ZeroGPU interception.
import spaces
import gradio as gr
import torch

from acestep.handler import AceStepHandler
from acestep.inference import GenerationConfig, GenerationParams, generate_music
from acestep.llm_inference import LLMHandler

DIT_MODEL = "acestep-v15-turbo"
LM_MODEL = "acestep-5Hz-lm-0.6B"
MAX_DURATION_SECONDS = 60


def get_storage_root() -> Path:
    for candidate in (Path("/data"), Path("/tmp/openvoicelabs-ace-step-data")):
        try:
            candidate.mkdir(parents=True, exist_ok=True)
            probe = candidate / ".write-test"
            probe.write_text("ok", encoding="utf-8")
            probe.unlink(missing_ok=True)
            return candidate
        except OSError:
            continue
    raise RuntimeError("No writable model storage directory is available.")


STORAGE_ROOT = get_storage_root()
os.environ["ACESTEP_PROJECT_ROOT"] = str(STORAGE_ROOT)
print(f"[OpenVoiceLabs] Model storage: {STORAGE_ROOT}")
print("[OpenVoiceLabs] Initializing ACE-Step 1.5 Turbo + 0.6B LM on ZeroGPU.")

# Current upstream AceStepHandler no longer accepts persistent_storage_path.
# Its project root is resolved through ACESTEP_PROJECT_ROOT instead.
dit_handler = AceStepHandler()
llm_handler = LLMHandler(persistent_storage_path=str(STORAGE_ROOT))

init_status, dit_ready = dit_handler.initialize_service(
    project_root=str(STORAGE_ROOT),
    config_path=DIT_MODEL,
    device="auto",
    use_flash_attention=False,
    compile_model=False,
    offload_to_cpu=False,
    offload_dit_to_cpu=False,
)
if not dit_ready:
    raise RuntimeError(f"ACE-Step DiT initialization failed: {init_status}")

from acestep.model_downloader import get_checkpoints_dir
checkpoint_dir = str(get_checkpoints_dir())

lm_status, lm_ready = llm_handler.initialize(
    checkpoint_dir=checkpoint_dir,
    lm_model_path=LM_MODEL,
    backend="pt",
    device="auto",
    offload_to_cpu=False,
    dtype=dit_handler.dtype,
)
if not lm_ready:
    raise RuntimeError(f"ACE-Step 5Hz LM initialization failed: {lm_status}")

print("[OpenVoiceLabs] ACE-Step 1.5 models are ready.")


def generate_song(
    prompt: str,
    lyrics: str,
    audio_duration: float,
    vocal_language: str,
    instrumental: bool,
    thinking: bool,
    audio_format: str,
    progress: gr.Progress = gr.Progress(),
) -> str:
    """Generate one audio track and return its cached file path.

    The current upstream acestep.inference.generate_music function already
    carries the ZeroGPU decorator; do not nest a second GPU allocation here.
    """
    prompt = str(prompt or "").strip()
    lyrics = str(lyrics or "").strip()
    if not prompt:
        raise gr.Error("Describe the song before generating.")
    if len(prompt) > 4000:
        raise gr.Error("Keep the song description under 4,000 characters.")
    if len(lyrics) > 4000:
        raise gr.Error("Keep the lyrics under 4,000 characters.")

    duration = max(10, min(MAX_DURATION_SECONDS, int(float(audio_duration or 45))))
    language = str(vocal_language or "en").strip()[:16]
    output_format = str(audio_format or "mp3").lower()
    if output_format not in {"mp3", "wav", "flac"}:
        output_format = "mp3"

    # ACE-Step recognizes this marker as a strictly instrumental request.
    lyric_input = "[Instrumental]" if instrumental else lyrics
    params = GenerationParams(
        task_type="text2music",
        caption=prompt[:4000],
        lyrics=lyric_input,
        instrumental=bool(instrumental),
        vocal_language=language,
        duration=float(duration),
        thinking=bool(thinking),
        use_cot_metas=True,
        use_cot_caption=True,
        use_cot_language=True,
    )
    config = GenerationConfig(
        batch_size=1,
        allow_lm_batch=False,
        use_random_seed=True,
        seeds=None,
        lm_batch_chunk_size=1,
        audio_format=output_format,
    )

    output_dir = Path(tempfile.mkdtemp(prefix="openvoicelabs-song-"))
    result = generate_music(
        dit_handler,
        llm_handler,
        params,
        config,
        save_dir=str(output_dir),
        progress=progress,
    )
    if not result.success:
        raise gr.Error(result.error or result.status_message or "ACE-Step generation failed.")

    for audio in result.audios:
        audio_path = str(audio.get("path") or "").strip()
        if audio_path and Path(audio_path).is_file():
            return audio_path
    raise gr.Error("ACE-Step finished but did not return a playable audio file.")


with gr.Blocks(title="OpenVoiceLabs · ACE-Step 1.5") as demo:
    gr.Markdown(
        """
        # OpenVoiceLabs Music Engine
        **ACE-Step 1.5 · ZeroGPU · Public anonymous API**

        This Space is the music-generation engine for the OpenVoiceLabs website.
        """
    )
    prompt_input = gr.Textbox(
        label="Song description",
        placeholder="Tamil pop melody about missing home, warm acoustic guitar and expressive vocals...",
        lines=4,
        max_lines=8,
    )
    lyrics_input = gr.Textbox(
        label="Custom lyrics (optional)",
        placeholder="[Verse 1]\nWrite your lyrics here...",
        lines=5,
        max_lines=12,
    )
    with gr.Row():
        duration_input = gr.Slider(
            minimum=10, maximum=MAX_DURATION_SECONDS, value=45, step=5,
            label="Duration (seconds)",
        )
        language_input = gr.Dropdown(
            choices=[
                ("English", "en"),
                ("Tamil", "ta"),
                ("Hindi", "hi"),
                ("Telugu", "te"),
                ("Malayalam", "ml"),
                ("Kannada", "kn"),
                ("Bengali", "bn"),
                ("Marathi", "mr"),
                ("Japanese", "ja"),
                ("Korean", "ko"),
                ("Arabic", "ar"),
            ],
            value="en",
            label="Vocal language",
        )
    with gr.Row():
        instrumental_input = gr.Checkbox(label="Instrumental only", value=False)
        thinking_input = gr.Checkbox(label="Use ACE-Step lyric / music reasoning", value=True)
        format_input = gr.Dropdown(["mp3", "wav", "flac"], value="mp3", label="Audio format")
    generate_button = gr.Button("Generate song", variant="primary")
    audio_output = gr.Audio(label="Generated song", type="filepath")

    generate_button.click(
        fn=generate_song,
        inputs=[
            prompt_input,
            lyrics_input,
            duration_input,
            language_input,
            instrumental_input,
            thinking_input,
            format_input,
        ],
        outputs=audio_output,
        api_name="generate_song",
    )

demo.queue(max_size=8, default_concurrency_limit=1)
demo.launch(server_name="0.0.0.0", server_port=7860, show_error=True)
