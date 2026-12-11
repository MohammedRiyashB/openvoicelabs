# Import spaces before torch/model libraries: ZeroGPU must control CUDA initialization.
import spaces
import os
import sys
import subprocess
import tempfile
import numpy as np
import soundfile as sf
import gradio as gr

# Pin the upstream commit so the Space build is reproducible.
CHATTERBOX_COMMIT = "ab55923c27757c90cfcc407baa57dc25a7d25217"
try:
    import chatterbox.mtl_tts  # noqa: F401
except ImportError:
    subprocess.check_call([
        sys.executable, "-m", "pip", "install", "--no-deps",
        f"git+https://github.com/resemble-ai/chatterbox.git@{CHATTERBOX_COMMIT}"
    ])

import torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

print("Loading Chatterbox Multilingual V3...", flush=True)
_MODEL = ChatterboxMultilingualTTS.from_pretrained(device="cuda", t3_model="v3")
print("Chatterbox V3 model loaded.", flush=True)
LANGUAGES = ChatterboxMultilingualTTS.get_supported_languages()


@spaces.GPU(duration=60)
def generate_tts_audio(text, language="en", reference_audio=None,
                       exaggeration=0.5, temperature=0.8, seed=0, cfg_weight=0.5):
    text = (text or "").strip()
    if not text:
        raise gr.Error("Enter text before generating.")
    if len(text) > 900:
        raise gr.Error("Maximum 900 characters per request.")
    if language not in LANGUAGES:
        raise gr.Error("Unsupported language. Tamil is not supported by Chatterbox Multilingual V3.")

    if seed:
        torch.manual_seed(int(seed))
        torch.cuda.manual_seed_all(int(seed))

    kwargs = {
        "language_id": language,
        "exaggeration": float(exaggeration),
        "temperature": float(temperature),
        "cfg_weight": float(cfg_weight),
    }
    if reference_audio:
        kwargs["audio_prompt_path"] = reference_audio

    with torch.inference_mode():
        wav = _MODEL.generate(text, **kwargs)

    audio = wav.detach().float().cpu().numpy().squeeze()
    fd, output_path = tempfile.mkstemp(prefix="ovl-tts-", suffix=".wav")
    os.close(fd)
    sf.write(output_path, np.asarray(audio, dtype=np.float32), int(_MODEL.sr), subtype="PCM_16")
    return output_path


with gr.Blocks(title="OpenVoiceLabs Chatterbox V3 reference") as demo:
    gr.Markdown(
        "# OpenVoiceLabs · Chatterbox Multilingual V3 reference\n"
        "**Not a Tamil model.** Select from the 23 languages supported by the upstream checkpoint."
    )
    text = gr.Textbox(label="Text", lines=4, max_lines=8)
    language = gr.Dropdown(
        choices=[(name, code) for code, name in LANGUAGES.items()],
        value="en", label="Language"
    )
    reference = gr.Audio(type="filepath", label="Optional reference voice")
    with gr.Row():
        exaggeration = gr.Slider(0.25, 2.0, value=0.5, step=0.05, label="Expression")
        temperature = gr.Slider(0.05, 1.5, value=0.8, step=0.05, label="Temperature")
        cfg_weight = gr.Slider(0.2, 1.0, value=0.5, step=0.05, label="CFG guidance")
    seed = gr.Number(value=0, precision=0, label="Seed (0 = random)")
    generate = gr.Button("Generate speech", variant="primary")
    output = gr.Audio(type="filepath", label="Generated speech")
    generate.click(
        generate_tts_audio,
        inputs=[text, language, reference, exaggeration, temperature, seed, cfg_weight],
        outputs=output,
        api_name="generate_tts_audio",
    )

demo.queue(default_concurrency_limit=1, max_size=8).launch()
