"""OpenVoiceLabs ACE-Step 1.5 Studio on Hugging Face ZeroGPU.
# OpenVoiceLabs deploy source: official ACE-Step HF Space snapshot.

Runs the official ACE-Step Gradio studio and keeps the legacy /generate_song
Gradio API used by the OpenVoiceLabs Render backend.
"""
from __future__ import annotations

import os
import subprocess
import sys
import tempfile
from pathlib import Path

os.environ["GRADIO_ANALYTICS_ENABLED"] = "False"
os.environ["TOKENIZERS_PARALLELISM"] = "false"
os.environ["TORCHAUDIO_USE_TORCHCODEC"] = "0"
os.environ["SERVICE_MODE_DIT_MODEL"] = "acestep-v15-turbo"
os.environ["SERVICE_MODE_DIT_MODEL_2"] = ""
os.environ["SERVICE_MODE_LM_MODEL"] = "acestep-5Hz-lm-1.7B"

for proxy_name in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY"):
    os.environ.pop(proxy_name, None)

# Keep the official model implementation in a separate runtime directory.
UPSTREAM = Path("/tmp/openvoicelabs-ace-step-github")
if not (UPSTREAM / "acestep" / "handler.py").is_file() or not (UPSTREAM / "acestep" / "ui" / "gradio" / "__init__.py").is_file():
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

# Import spaces before torch so ZeroGPU can intercept CUDA operations.
import spaces
import gradio as gr
import torch

from acestep.handler import AceStepHandler
from acestep.inference import GenerationConfig, GenerationParams, generate_music
from acestep.llm_inference import LLMHandler
from acestep.dataset_handler import DatasetHandler
from acestep.ui.gradio import create_gradio_interface
from acestep.model_downloader import get_checkpoints_dir

DIT_MODEL = "acestep-v15-turbo"
LM_MODEL = "acestep-5Hz-lm-1.7B"
LEGACY_API_MAX_DURATION_SECONDS = 60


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
print(f"[OpenVoiceLabs] Model storage: {STORAGE_ROOT}")
os.environ["ACESTEP_PROJECT_ROOT"] = str(UPSTREAM)
os.environ["ACESTEP_CHECKPOINTS_DIR"] = str(STORAGE_ROOT / "checkpoints")
print(f"[OpenVoiceLabs] ACE-Step source: {UPSTREAM}")
print("[OpenVoiceLabs] Initializing ACE-Step 1.5 Turbo + 1.7B LM on ZeroGPU.")

# The current upstream handler resolves its project root from ACESTEP_PROJECT_ROOT.
dit_handler = AceStepHandler()
llm_handler = LLMHandler(persistent_storage_path=str(STORAGE_ROOT))
dataset_handler = DatasetHandler()

# ZeroGPU models are initialized at startup. GPU allocation is requested by
# the official Gradio event handlers when the user starts an inference action.
init_status, dit_ready = dit_handler.initialize_service(
    project_root=str(UPSTREAM),
    config_path=DIT_MODEL,
    device="auto",
    use_flash_attention=False,
    compile_model=False,
    offload_to_cpu=False,
    offload_dit_to_cpu=False,
)
if not dit_ready:
    raise RuntimeError(f"ACE-Step DiT initialization failed: {init_status}")

checkpoint_dir = str(get_checkpoints_dir())
lm_status, lm_ready = llm_handler.initialize(
    checkpoint_dir=checkpoint_dir,
    lm_model_path=LM_MODEL,
    backend="pt",
    device="auto",
    offload_to_cpu=False,
    dtype=dit_handler.dtype,
)
if lm_ready:
    print("[OpenVoiceLabs] ACE-Step 5Hz LM is ready.")
else:
    print(f"[OpenVoiceLabs] 5Hz LM unavailable; music generation remains available: {lm_status}")
    init_status = f"{init_status}\n{lm_status}"

# IMPORTANT: the upstream generate_music function is itself ZeroGPU-decorated.
# Passing AceStepHandler / LLMHandler into that decorator makes ZeroGPU pickle the
# handlers; AceStepDiTModel contains a local lambda and cannot be pickled.
# Keep the handlers as worker-inherited globals and send only plain config objects
# through the ZeroGPU queue. The underlying inference function runs inside the
# allocated GPU worker without nesting a second ZeroGPU wrapper.
import acestep.inference as _ace_inference
import acestep.ui.gradio.events.results.generation_progress as _ace_generation_progress

_wrapped_generate_music = _ace_inference.generate_music
_unwrapped_generate_music = getattr(_wrapped_generate_music, "__wrapped__", None)
if _unwrapped_generate_music is None:
    raise RuntimeError("ACE-Step generate_music is not ZeroGPU wrapped as expected.")

@spaces.GPU(duration=180)
def _run_generation_in_gpu_worker(params, config, save_dir=None):
    return _unwrapped_generate_music(
        dit_handler,
        llm_handler,
        params=params,
        config=config,
        save_dir=save_dir,
        progress=None,
    )

def _generate_music_dispatch(_dit_handler, _llm_handler, params, config, save_dir=None, progress=None):
    # Deliberately do not forward model handlers or Gradio progress objects.
    return _run_generation_in_gpu_worker(params, config, save_dir)

# The official Studio's generation pipeline imports generate_music into this
# module; replace that reference before constructing the interface.
_ace_generation_progress.generate_music = _generate_music_dispatch
_ace_inference.generate_music = _generate_music_dispatch
generate_music = _generate_music_dispatch

print("[OpenVoiceLabs] ACE-Step 1.5 DiT is ready.")

# Build the full upstream ACE-Step Gradio interface with pre-initialized handlers.
init_params = {
    "pre_initialized": True,
    "service_mode": True,
    "checkpoint": None,
    "config_path": DIT_MODEL,
    "config_path_2": None,
    "device": "auto",
    "init_llm": bool(lm_ready),
    "lm_model_path": LM_MODEL,
    "backend": "pt",
    "use_flash_attention": False,
    "offload_to_cpu": False,
    "offload_dit_to_cpu": False,
    "init_status": init_status,
    "enable_generate": bool(dit_ready),
    "dit_handler": dit_handler,
    "dit_handler_2": None,
    "available_dit_models": [DIT_MODEL],
    "llm_handler": llm_handler,
    "language": "en",
    "persistent_storage_path": str(STORAGE_ROOT),
    "debug_ui": False,
}

demo = create_gradio_interface(
    dit_handler,
    llm_handler,
    dataset_handler,
    init_params=init_params,
    language="en",
)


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
    """Preserve the existing website API: /generate_song."""
    prompt = str(prompt or "").strip()
    lyrics = str(lyrics or "").strip()
    if not prompt:
        raise gr.Error("Describe the song before generating.")
    if len(prompt) > 4000:
        raise gr.Error("Keep the song description under 4,000 characters.")
    if len(lyrics) > 4000:
        raise gr.Error("Keep the lyrics under 4,000 characters.")

    duration = max(
        10,
        min(LEGACY_API_MAX_DURATION_SECONDS, int(float(audio_duration or 45))),
    )
    language = str(vocal_language or "en").strip()[:16]
    output_format = str(audio_format or "mp3").lower()
    if output_format not in {"mp3", "wav", "flac"}:
        output_format = "mp3"

    lyric_input = "[Instrumental]" if instrumental else lyrics
    use_lm = bool(lm_ready)
    params = GenerationParams(
        task_type="text2music",
        caption=prompt[:4000],
        lyrics=lyric_input,
        instrumental=bool(instrumental),
        vocal_language=language,
        duration=float(duration),
        thinking=bool(thinking and use_lm),
        use_cot_metas=use_lm,
        use_cot_caption=use_lm,
        use_cot_language=use_lm,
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


# Keep the Render backend's existing API name and argument order unchanged.
# The full ACE-Step studio is shown above this collapsed compatibility section.
with demo:
    with gr.Accordion("OpenVoiceLabs website API compatibility", open=False):
        gr.Markdown(
            "This section preserves the existing Render backend endpoint. "
            "Use the full ACE-Step Studio above for the complete generation workflow."
        )
        api_prompt_input = gr.Textbox(
            label="Song description",
            placeholder="Modern dance-pop with expressive vocals and a memorable chorus...",
            lines=4,
            max_lines=8,
        )
        api_lyrics_input = gr.Textbox(
            label="Custom lyrics (optional)",
            placeholder="[Verse 1]\nWrite your lyrics here...",
            lines=5,
            max_lines=12,
        )
        with gr.Row():
            api_duration_input = gr.Slider(
                minimum=10,
                maximum=LEGACY_API_MAX_DURATION_SECONDS,
                value=45,
                step=5,
                label="Duration (seconds)",
            )
            api_language_input = gr.Dropdown(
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
            api_instrumental_input = gr.Checkbox(label="Instrumental only", value=False)
            api_thinking_input = gr.Checkbox(
                label="Use ACE-Step lyric / music reasoning",
                value=bool(lm_ready),
            )
            api_format_input = gr.Dropdown(
                ["mp3", "wav", "flac"],
                value="mp3",
                label="Audio format",
            )
        api_generate_button = gr.Button("Generate song (API)", variant="primary")
        api_audio_output = gr.Audio(label="Generated song", type="filepath")
        api_generate_button.click(
            fn=generate_song,
            inputs=[
                api_prompt_input,
                api_lyrics_input,
                api_duration_input,
                api_language_input,
                api_instrumental_input,
                api_thinking_input,
                api_format_input,
            ],
            outputs=api_audio_output,
            api_name="generate_song",
        )


demo.queue(max_size=20, default_concurrency_limit=1)
demo.launch(server_name="0.0.0.0", server_port=7860, share=False, show_error=True)
