---
title: OpenVoiceLabs ACE-Step 1.5 Studio
emoji: 🎵
colorFrom: purple
colorTo: blue
sdk: gradio
sdk_version: 6.2.0
python_version: 3.11
app_file: app.py
pinned: false
license: mit
models:
  - ACE-Step/Ace-Step1.5
---

# OpenVoiceLabs ACE-Step 1.5 Studio

OpenVoiceLabs runs the full native ACE-Step 1.5 Gradio Studio on Hugging Face ZeroGPU.

- Full ACE-Step Gradio workflow: Simple, Custom, Remix, Repaint, reference audio, lyrics, metadata, scoring and LRC tools.
- ACE-Step v1.5 Turbo DiT.
- ACE-Step 5Hz LM 1.7B using the PyTorch backend.
- Hugging Face ZeroGPU on-demand GPU allocation.
- The existing Render backend API name /generate_song and its argument order are preserved.

The Space clones the official ACE-Step 1.5 implementation at startup and stores model checkpoints in persistent storage when available. First startup and model download can take time. ZeroGPU is shared, quota-limited compute; it is not an always-on dedicated GPU.
