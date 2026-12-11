import os, tempfile, threading
import gradio as gr
import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

MODEL_ID = os.getenv("QWEN_TTS_MODEL", "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice")
DEVICE = "cuda:0" if torch.cuda.is_available() else "cpu"
DTYPE = torch.bfloat16 if torch.cuda.is_available() and torch.cuda.is_bf16_supported() else (torch.float16 if torch.cuda.is_available() else torch.float32)
_lock = threading.Lock()
_model = None

def get_model():
    global _model
    if _model is None:
        with _lock:
            if _model is None:
                kwargs = {"device_map": DEVICE, "dtype": DTYPE}
                if torch.cuda.is_available(): kwargs["attn_implementation"] = "flash_attention_2"
                _model = Qwen3TTSModel.from_pretrained(MODEL_ID, **kwargs)
    return _model

def generate_qwen(text, language="English", speaker="Ryan", instruction=""):
    text=(text or "").strip()
    if not text: raise gr.Error("Enter text first.")
    if len(text)>1200: raise gr.Error("Maximum 1200 characters per request.")
    model=get_model()
    wavs,sr=model.generate_custom_voice(text=text,language=language,speaker=speaker,instruct=(instruction or None))
    fd,path=tempfile.mkstemp(suffix=".wav"); os.close(fd)
    sf.write(path,np.asarray(wavs[0]).squeeze(),int(sr))
    return path

LANGS=["Auto","Chinese","English","Japanese","Korean","German","French","Russian","Portuguese","Spanish","Italian"]
SPEAKERS=["Vivian","Serena","Uncle_Fu","Dylan","Eric","Ryan","Aiden","Ono_Anna","Sohee"]
with gr.Blocks(title="OpenVoiceLabs Qwen3-TTS") as demo:
    gr.Markdown("# OpenVoiceLabs · Qwen3-TTS 0.6B CustomVoice")
    txt=gr.Textbox(label="Text",lines=4)
    lang=gr.Dropdown(LANGS,value="English",label="Language")
    voice=gr.Dropdown(SPEAKERS,value="Ryan",label="Voice")
    style=gr.Textbox(label="Voice instruction (optional)")
    out=gr.Audio(type="filepath",label="Generated speech")
    btn=gr.Button("Generate",variant="primary")
    btn.click(generate_qwen,[txt,lang,voice,style],[out],api_name="generate_qwen")
demo.queue(default_concurrency_limit=1,max_size=12).launch()
