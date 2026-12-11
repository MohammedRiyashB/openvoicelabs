---
title: OpenVoiceLabs TTS
emoji: 🎙️
colorFrom: gray
colorTo: indigo
sdk: gradio
sdk_version: 6.33.0
python_version: "3.12"
app_file: app.py
pinned: false
startup_duration_timeout: 1h
---

OpenVoiceLabs multilingual Chatterbox V3 inference API. Model initialization is deferred until a ZeroGPU request so CUDA is only touched inside the GPU allocation.
