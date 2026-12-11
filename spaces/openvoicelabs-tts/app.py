# Import spaces before torch/model libraries: ZeroGPU must control CUDA initialization.
import spaces
import os
import sys
import subprocess
import tempfile
import threading
import numpy as np
import soundfile as sf
import gradio as gr

# Install Chatterbox package code without its old torch/torchaudio/Gradio pins.
try:
    import chatterbox.mtl_tts  # noqa: F401
except ImportError:
    subprocess.check_call([
        sys.executable, "-m", "pip", "install", "--no-deps", "chatterbox-tts==0.1.7"
    ])

import torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

_MODEL = None
_MODEL_LOCK = threading.Lock()
LANGUAGES = ChatterboxMultilingualTTS.get_supported_languages()

def get_model():
    global _MODEL
    if _MODEL is None:
        with _MODEL_LOCK:
            if _MODEL is None:
                print("Loading Chatterbox Multilingual V3 on allocated GPU...", flush=True)
                _MODEL = ChatterboxMultilingualTTS.from_pretrained(
                    device="cuda", t3_model="v3"
                )
                print("Chatterbox V3 model loaded.", flush=True)
    return _MODEL

@spaces.GPU(duration=60)
def generate_tts_audio(text, language="en", reference_audio=None,
                       exaggeration=0.5, temperature=0.8, seed=0, pace=0.5):
    text = (text or "").strip()
    if not text:
        raise gr.Error("Enter text before generating.")
    if len(text) > 900:
        raise gr.Error("Maximum 900 characters per request.")
    if language not in LANGUAGES:
        raise gr.Error("Unsupported language. Select a listed language.")

    model = get_model()
    if seed:
        torch.manual_seed(int(seed))
        torch.cuda.manual_seed_all(int(seed))

    kwargs = {
        "language_id": language,
        "exaggeration": float(exaggeration),
        "temperature": float(temperature),
        "cfg_weight": float(pace),
    }
    if reference_audio:
        kwargs["audio_prompt_path"] = reference_audio

    with torch.inference_mode():
        wav = model.generate(text, **kwargs)

    audio = wav.detach().float().cpu().numpy().squeeze()
    fd, output_path = tempfile.mkstemp(prefix="ovl-tts-", suffix=".wav")
    os.close(fd)
    sf.write(output_path, np.asarray(audio, dtype=np.float32), int(model.sr), subtype="PCM_16")
    return output_path

with gr.Blocks(title="OpenVoiceLabs TTS") as demo:
    gr.Markdown("# OpenVoiceLabs · Multilingual V3")
    text = gr.Textbox(label="Text", lines=4, max_lines=8)
    language = gr.Dropdown(
        choices=[(name, code) for code, name in LANGUAGES.items()],
        value="en", label="Language"
    )
    reference = gr.Audio(type="filepath", label="Optional reference voice")
    with gr.Row():
        exaggeration = gr.Slider(0.25, 2.0, value=0.5, step=0.05, label="Expression")
        temperature = gr.Slider(0.05, 1.5, value=0.8, step=0.05, label="Temperature")
        pace = gr.Slider(0.2, 1.0, value=0.5, step=0.05, label="Pace / CFG")
    seed = gr.Number(value=0, precision=0, label="Seed (0 = random)")
    generate = gr.Button("Generate speech", variant="primary")
    output = gr.Audio(type="filepath", label="Generated speech")
    generate.click(
        generate_tts_audio,
        inputs=[text, language, reference, exaggeration, temperature, seed, pace],
        outputs=output,
        api_name="generate_tts_audio",
    )

demo.queue(default_concurrency_limit=1, max_size=8).launch()
