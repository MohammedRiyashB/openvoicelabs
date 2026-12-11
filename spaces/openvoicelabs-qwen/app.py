# Import spaces first so ZeroGPU can patch CUDA before torch is initialized.
import spaces
import os
import tempfile
import numpy as np
import soundfile as sf
import gradio as gr
import torch
from huggingface_hub import snapshot_download
from qwen_tts import Qwen3TTSModel

MODEL_ID = os.getenv("QWEN_TTS_MODEL", "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice")
LANGUAGES = [
    "Chinese", "English", "Japanese", "Korean", "German",
    "French", "Russian", "Portuguese", "Spanish", "Italian",
]
SPEAKERS = [
    "Vivian", "Serena", "Uncle_Fu", "Dylan", "Eric",
    "Ryan", "Aiden", "Ono_Anna", "Sohee",
]

# Download model files during Space startup, then let ZeroGPU pack the CUDA
# weights once. This avoids downloading/loading the checkpoint inside a request.
print(f"Downloading {MODEL_ID}...", flush=True)
MODEL_PATH = snapshot_download(MODEL_ID)
print("Loading Qwen3-TTS 0.6B onto ZeroGPU...", flush=True)
_MODEL = Qwen3TTSModel.from_pretrained(
    MODEL_PATH,
    device_map="cuda",
    dtype=torch.bfloat16,
    attn_implementation="sdpa",
)
print("Qwen3-TTS model ready.", flush=True)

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

    # 0.6B CustomVoice uses its built-in speaker timbres. Instruction-based
    # style control is supported by the 1.7B CustomVoice checkpoint.
    with torch.inference_mode():
        wavs, sample_rate = _MODEL.generate_custom_voice(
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
    instruction = gr.Textbox(label="Instruction (optional)", placeholder="Not applied by 0.6B; kept for backend API compatibility.")
    generate = gr.Button("Generate speech", variant="primary")
    output = gr.Audio(type="filepath", label="Generated speech")
    generate.click(
        generate_qwen, inputs=[text, language, speaker, instruction], outputs=output,
        api_name="generate_qwen"
    )

demo.queue(default_concurrency_limit=1, max_size=8).launch()
