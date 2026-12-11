# OpenVoiceLabs pipeline quick start

The executable pipeline is committed at `research/openvoicelabs-foundation/pipeline.py`.

## Pinned source inventory (Hub metadata checked 2026-12-11)

| Source | Revision | License tag | Gated | Approx repository storage |
|---|---|---|---|---:|
| Qwen3-TTS 0.6B Base | `5d83992436eae1d760afd27aff78a71d676296fc` | Apache-2.0 | No | 2.51 GB |
| Kokoro-82M | `f3ff3571791e39611d31c381e3a41a3af07b4987` | Apache-2.0 | No | 1.23 GB |
| Chatterbox | `5bb1f6ee58e50c3b8d408bc82a6d3740c2db6e18` | MIT | No | 23.65 GB |
| Orpheus 3B | `4206a56e5a68cf6cf96900a8a78acd3370c02eb6` | Apache-2.0 | Yes | 56.69 GB |

These figures are the upstream repositories' reported storage, not guaranteed download sizes. Chatterbox and Orpheus are large; Orpheus requires upstream gated access. Read the complete model cards and individual asset terms before republishing any source weights.

## Commands

From the project root:

```bash
pip install -r research/openvoicelabs-foundation/requirements.txt
python research/openvoicelabs-foundation/pipeline.py audit
python research/openvoicelabs-foundation/pipeline.py download --models qwen kokoro chatterbox orpheus
python research/openvoicelabs-foundation/pipeline.py verify-sources
python research/openvoicelabs-foundation/pipeline.py prepare-student
```

Set `HF_TOKEN` in the runtime environment (never commit it) if downloading gated content. First accept Orpheus access conditions on its Hugging Face page.

## Architecture decision

This is not a checkpoint merge. The upstream architectures and tokenizers differ. The single student target is Qwen3-TTS 0.6B Base fine-tuned as OpenVoiceLabs. Kokoro, Chatterbox and Orpheus are separate research/teacher references unless a future distillation path is explicitly cleared by technical compatibility, source terms and dataset consent.

## Release gate

A model cannot be marked complete until a real student checkpoint, licensed dataset manifest, completed training report, passing held-out evaluation, passing audio inference smoke test and provenance are present. Then:

```bash
python research/openvoicelabs-foundation/pipeline.py verify-release
python research/openvoicelabs-foundation/pipeline.py publish
```

The script prints `RELEASE DONE — MODEL COMPLETED` only after all evidence passes. It does not fake training or completion.
