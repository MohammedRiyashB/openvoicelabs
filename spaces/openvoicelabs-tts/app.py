import os, tempfile, threading
import spaces
import gradio as gr
import numpy as np
import soundfile as sf
import torch
import subprocess, sys
# Install Chatterbox without its pinned Torch/Gradio versions so the ZeroGPU image
# keeps the platform-supported CUDA PyTorch and current Gradio runtime.
subprocess.check_call([sys.executable, "-m", "pip", "install", "--no-deps", "chatterbox-tts==0.1.7"])
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
_model = ChatterboxMultilingualTTS.from_pretrained(device="cuda", t3_model="v3")

@spaces.GPU(duration=60)
def generate_tts_audio(text, language="en", reference_audio=None, exaggeration=0.5, temperature=0.8, seed=0, pace=0.5):
    text = (text or "").strip()
    if not text: raise gr.Error("Enter text first.")
    if len(text) > 900: raise gr.Error("Maximum 900 characters per request.")
    model = _model
    if seed: torch.manual_seed(int(seed))
    kwargs = {"language_id": str(language or "en")}
    if reference_audio: kwargs["audio_prompt_path"] = reference_audio
    try:
        wav = model.generate(text, exaggeration=float(exaggeration), temperature=float(temperature), **kwargs)
    except TypeError:
        wav = model.generate(text, **kwargs)
    audio = wav.detach().float().cpu().numpy().squeeze() if hasattr(wav, "detach") else np.asarray(wav).squeeze()
    fd, path = tempfile.mkstemp(suffix=".wav"); os.close(fd)
    sf.write(path, audio, int(model.sr))
    return path

with gr.Blocks(title="OpenVoiceLabs TTS") as demo:
    gr.Markdown("# OpenVoiceLabs · Chatterbox Multilingual V3")
    txt = gr.Textbox(label="Text", lines=4)
    lang = gr.Dropdown(["ar","da","de","el","en","es","fi","fr","he","hi","it","ja","ko","ms","nl","no","pl","pt","ru","sv","sw","tr","zh"], value="en", label="Language")
    ref = gr.Audio(type="filepath", label="Optional reference voice")
    ex = gr.Slider(.25,2,value=.5,label="Expression")
    temp = gr.Slider(.05,1.5,value=.8,label="Temperature")
    seed = gr.Number(value=0, precision=0, label="Seed")
    pace = gr.Slider(.2,1,value=.5,label="Pace")
    out = gr.Audio(type="filepath", label="Generated speech")
    btn = gr.Button("Generate", variant="primary")
    btn.click(generate_tts_audio,[txt,lang,ref,ex,temp,seed,pace],[out],api_name="generate_tts_audio")
demo.queue(default_concurrency_limit=1,max_size=16).launch()
