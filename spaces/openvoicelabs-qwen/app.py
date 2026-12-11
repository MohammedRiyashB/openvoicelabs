# Import spaces before torch/model libraries: ZeroGPU must control CUDA initialization.
import spaces
import os
import tempfile
import threading
import numpy as np
import soundfile as sf
import gradio as gr

import torch
from qwen_tts import Qwen3TTSModel

MODEL_ID = os.getenv("QWEN_TTS_MODEL", "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice")
_MODEL = None
_MODEL_LOCK = threading.Lock()

LANGUAGES = [
    "Chinese", "English", "Japanese", "Korean", "German",
    "French", "Russian", "Portuguese", "Spanish", "Italian",
]
SPEAKERS = [
    "Vivian", "Serena", "Uncle_Fu", "Dylan", "Eric",
    "Ryan", "Aiden", "Ono_Anna", "Sohee",
]

def get_model():
    global _MODEL
    if _MODEL is None:
        with _MODEL_LOCK:
            if _MODEL is None:
                dtype = torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16
                print(f"Loading {MODEL_ID} on allocated GPU...", flush=True)
                _MODEL = Qwen3TTSModel.from_pretrained(
                    MODEL_ID, device_map="cuda:0", dtype=dtype
                )
                print("Qwen3-TTS model loaded.", flush=True)
    return _MODEL

@spaces.GPU(duration=60)
def generate_qwen(text, language="English", speaker="Ryan", instruction=""):
    text = (text or "").strip()
    if not text:
        raise gr.Error("Enter text before generating.")
    if len(text) > 1200:
        raise gr.Error("Maximum 1200 characters per request.")
    if language not in LANGUAGES:
        raise gr.Error("Unsupported Qwen3-TTS language.")
    if speaker not in SPEAKERS:
        raise gr.Error("Unsupported Qwen3-TTS speaker.")

    model = get_model()
    # The 0.6B CustomVoice checkpoint uses built-in speaker timbres; instruction
    # control is available in the 1.7B CustomVoice checkpoint, not this 0.6B model.
    with torch.inference_mode():
        wavs, sample_rate = model.generate_custom_voice(
            text=text, language=language, speaker=speaker
        )

    audio = np.asarray(wavs[0], dtype=np.float32).squeeze()
    fd, output_path = tempfile.mkstemp(prefix="ovl-qwen-", suffix=".wav")
    os.close(fd)
    sf.write(output_path, audio, int(sample_rate), subtype="PCM_16")
    return output_path

with gr.Blocks(title="OpenVoiceLabs Qwen3-TTS") as demo:
    gr.Markdown(
        "# OpenVoiceLabs · Qwen3-TTS 0.6B\n"
        "Natural speech with nine built-in voices across ten languages."
    )
    text = gr.Textbox(label="Text", lines=4, max_lines=8)
    with gr.Row():
        language = gr.Dropdown(LANGUAGES, value="English", label="Language")
        speaker = gr.Dropdown(SPEAKERS, value="Ryan", label="Voice")
    gr.Markdown("0.6B CustomVoice uses built-in voice styles. Instruction-based style control requires the 1.7B model.")
    instruction = gr.Textbox(label="Instruction (optional)", placeholder="Not applied by the 0.6B checkpoint; kept for backend API compatibility.")
    generate = gr.Button("Generate speech", variant="primary")
    output = gr.Audio(type="filepath", label="Generated speech")
    generate.click(
        generate_qwen, inputs=[text, language, speaker, instruction], outputs=output,
        api_name="generate_qwen"
    )

demo.queue(default_concurrency_limit=1, max_size=8).launch()
