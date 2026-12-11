# Inference

Planned stable interfaces:
- `synthesize(text, language, style, reference_audio=None)`
- `synthesize_stream(...)`

The checkpoint, tokenizer/codec and decoder must have compatible version metadata. Validate input length, supported languages, reference-audio consent and resource limits. No trained weights or working synthesizer are included yet.
