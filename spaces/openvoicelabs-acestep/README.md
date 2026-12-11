---
title: OpenVoiceLabs ACE-Step 1.5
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

# OpenVoiceLabs ACE-Step 1.5

Public music-generation Space used by the OpenVoiceLabs frontend and Render backend.

- ACE-Step 1.5 Turbo DiT
- ACE-Step 5Hz LM 1.7B with the PyTorch backend
- Hugging Face ZeroGPU for on-demand inference
- Anonymous Gradio API endpoint: `/generate_song`

The first startup clones the official ACE-Step 1.5 implementation and downloads the model checkpoints. Cold starts and shared ZeroGPU queues can take time. Anonymous ZeroGPU capacity is limited and is not an unlimited 24/7 GPU.
