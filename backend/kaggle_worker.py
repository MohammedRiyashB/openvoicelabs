#!/usr/bin/env python3
"""Kaggle pull worker for OpenVoiceLabs + ACE-Step 1.5.

The worker makes outbound HTTPS requests to Render and localhost only.
No public Kaggle tunnel is required.
"""
from __future__ import annotations

import base64
import json
import os
import sys
import time
from pathlib import Path
from urllib.parse import urljoin

import requests

RENDER_API = os.getenv("OPENVOICELABS_API_URL", "https://openvoicelabs-api.onrender.com").rstrip("/")
ACESTEP_API = os.getenv("ACESTEP_API_URL", "http://127.0.0.1:8001").rstrip("/")
POLL_SECONDS = float(os.getenv("WORKER_POLL_SECONDS", "3"))
TASK_TIMEOUT_SECONDS = int(os.getenv("ACESTEP_TASK_TIMEOUT", "900"))


def get_worker_token() -> str:
    token = os.getenv("KAGGLE_WORKER_TOKEN", "").strip()
    if token:
        return token
    try:
        from kaggle_secrets import UserSecretsClient
        token = UserSecretsClient().get_secret("KAGGLE_WORKER_TOKEN")
    except Exception as exc:
        raise RuntimeError(
            "Add KAGGLE_WORKER_TOKEN in Kaggle Add-ons > Secrets and enable notebook access."
        ) from exc
    if not token:
        raise RuntimeError("KAGGLE_WORKER_TOKEN is empty.")
    return token.strip()


TOKEN = get_worker_token()
HTTP = requests.Session()
HTTP.headers.update({"Authorization": f"Bearer {TOKEN}"})


def json_data(response: requests.Response):
    response.raise_for_status()
    payload = response.json()
    if isinstance(payload, dict) and payload.get("error"):
        raise RuntimeError(str(payload["error"]))
    return payload.get("data", payload) if isinstance(payload, dict) else payload


def submit_to_acestep(job: dict) -> tuple[bytes, dict]:
    payload = {
        "prompt": job["prompt"],
        "lyrics": job.get("lyrics", ""),
        "audio_duration": job.get("audio_duration", 60),
        "thinking": bool(job.get("thinking", True)),
        "vocal_language": job.get("vocal_language", "en"),
        "audio_format": job.get("audio_format", "mp3"),
        "key_scale": job.get("key_scale", ""),
        "time_signature": job.get("time_signature", "4"),
    }
    if job.get("bpm") is not None:
        payload["bpm"] = job["bpm"]

    submitted = HTTP.post(
        f"{ACESTEP_API}/release_task",
        json=payload,
        timeout=120,
    )
    result = json_data(submitted)
    task_id = result.get("task_id") if isinstance(result, dict) else None
    if not task_id:
        raise RuntimeError(f"ACE-Step did not return task_id: {str(result)[:500]}")

    deadline = time.time() + TASK_TIMEOUT_SECONDS
    task_result = None
    while time.time() < deadline:
        queried = HTTP.post(
            f"{ACESTEP_API}/query_result",
            json={"task_id_list": [task_id]},
            timeout=60,
        )
        rows = json_data(queried)
        row = rows[0] if isinstance(rows, list) and rows else None
        if not row:
            time.sleep(2.5)
            continue

        status = int(row.get("status", 0))
        if status == 2:
            raise RuntimeError(str(row.get("error") or row.get("result") or "ACE-Step task failed.")[:500])
        if status == 1:
            raw_result = row.get("result", "[]")
            if isinstance(raw_result, str):
                try:
                    parsed = json.loads(raw_result)
                except json.JSONDecodeError:
                    parsed = []
            else:
                parsed = raw_result
            task_result = parsed[0] if isinstance(parsed, list) and parsed else parsed
            break
        time.sleep(2.5)

    if not task_result:
        raise TimeoutError(f"ACE-Step task {task_id} exceeded {TASK_TIMEOUT_SECONDS} seconds.")

    audio_ref = task_result.get("file") if isinstance(task_result, dict) else None
    if not audio_ref:
        raise RuntimeError("ACE-Step finished but did not return an audio file path.")

    audio_url = audio_ref if str(audio_ref).startswith(("http://", "https://")) else urljoin(ACESTEP_API + "/", str(audio_ref).lstrip("/"))
    audio_response = HTTP.get(audio_url, timeout=180)
    audio_response.raise_for_status()
    audio = audio_response.content
    if not audio:
        raise RuntimeError("ACE-Step returned an empty audio file.")

    suffix = Path(str(audio_ref).split("?", 1)[0]).suffix.lower() or f".{payload['audio_format']}"
    mime = {
        ".mp3": "audio/mpeg",
        ".wav": "audio/wav",
        ".flac": "audio/flac",
        ".opus": "audio/ogg",
        ".aac": "audio/aac",
    }.get(suffix, "application/octet-stream")
    metadata = {
        "taskId": task_id,
        "prompt": job["prompt"],
        "duration": payload["audio_duration"],
        "metas": task_result.get("metas") if isinstance(task_result, dict) else None,
        "generationInfo": task_result.get("generation_info") if isinstance(task_result, dict) else None,
    }
    return audio, {"mime_type": mime, "filename": f"openvoicelabs-music{suffix}", "metadata": metadata}


def report_failure(job_id: str, error: Exception) -> None:
    try:
        HTTP.post(
            f"{RENDER_API}/api/internal/music/worker/{job_id}/complete",
            json={"status": "failed", "error": str(error)[:450]},
            timeout=45,
        ).raise_for_status()
    except Exception as report_error:
        print(f"[worker] Could not report failure for {job_id}: {report_error}", flush=True)


def main() -> None:
    health = requests.get(f"{ACESTEP_API}/health", timeout=20)
    health.raise_for_status()
    print(f"[worker] ACE-Step ready at {ACESTEP_API}", flush=True)
    print(f"[worker] Polling Render backend: {RENDER_API}", flush=True)

    while True:
        try:
            response = HTTP.get(
                f"{RENDER_API}/api/internal/music/worker/next",
                timeout=45,
            )
            response.raise_for_status()
            job = response.json().get("job")
            if not job:
                time.sleep(POLL_SECONDS)
                continue

            job_id = job["id"]
            print(f"[worker] Generating job {job_id}", flush=True)
            try:
                audio, details = submit_to_acestep(job)
                completion = {
                    "status": "succeeded",
                    "audio_base64": base64.b64encode(audio).decode("ascii"),
                    **details,
                }
                saved = HTTP.post(
                    f"{RENDER_API}/api/internal/music/worker/{job_id}/complete",
                    json=completion,
                    timeout=180,
                )
                saved.raise_for_status()
                print(f"[worker] Completed {job_id} ({len(audio)} bytes)", flush=True)
            except Exception as exc:
                print(f"[worker] Job {job_id} failed: {exc}", flush=True)
                report_failure(job_id, exc)

        except KeyboardInterrupt:
            print("[worker] Stopped by user.", flush=True)
            break
        except Exception as exc:
            print(f"[worker] Poll error: {exc}", flush=True)
            time.sleep(15)


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"[worker] Startup error: {exc}", file=sys.stderr, flush=True)
        raise
