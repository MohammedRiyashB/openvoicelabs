"""Pluggable interfaces; concrete networks follow baseline selection."""
from __future__ import annotations
from dataclasses import dataclass
from typing import Protocol
import torch

@dataclass
class SpeechRequest:
    text: str
    language: str
    style: str = "neutral"
    reference_audio: str | None = None
    seed: int = 42

class TextEncoder(Protocol):
    def __call__(self, token_ids: torch.Tensor) -> torch.Tensor: ...

class SpeakerEncoder(Protocol):
    def __call__(self, waveform: torch.Tensor, sample_rate: int) -> torch.Tensor: ...

class SpeechTokenModel(Protocol):
    def generate(self, text_features: torch.Tensor, speaker_features: torch.Tensor | None,
                 style: str, seed: int = 42) -> torch.Tensor: ...

class AudioDecoder(Protocol):
    def decode(self, acoustic_tokens: torch.Tensor) -> torch.Tensor: ...
