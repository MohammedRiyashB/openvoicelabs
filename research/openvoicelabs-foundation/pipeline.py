#!/usr/bin/env python3
"""OpenVoiceLabs reproducible source audit, download, checksum and release gate."""
from __future__ import annotations
import argparse, hashlib, json, os, sys
from datetime import datetime, timezone
from pathlib import Path
from huggingface_hub import HfApi, snapshot_download, upload_folder

ROOT = Path(__file__).resolve().parent
ART = ROOT / "artifacts"
REGISTRY = json.loads((ROOT / "model_registry.json").read_text())
STATUS = ART / "pipeline_status.json"
API = HfApi()

def utc():
    return datetime.now(timezone.utc).isoformat()

def sha256(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(8 * 1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def status(stage, state, details=None):
    ART.mkdir(parents=True, exist_ok=True)
    data = json.loads(STATUS.read_text()) if STATUS.exists() else {"project": REGISTRY["project"], "stages": {}}
    data["updated_at"] = utc()
    data["stages"][stage] = {"state": state, "at": utc(), "details": details or {}}
    data["overall"] = "INCOMPLETE"
    STATUS.write_text(json.dumps(data, indent=2) + "\n")

def audit():
    out, failures = [], []
    for m in REGISTRY["sources"]:
        info = API.model_info(m["repo_id"], revision=m["revision"])
        resolved = info.sha
        item = {"name": m["name"], "repo_id": m["repo_id"], "requested_revision": m["revision"],
                "resolved_revision": resolved, "expected_license_tag": m["license"],
                "gated": bool(getattr(info, "gated", False)), "status": "PASS" if resolved == m["revision"] else "FAIL"}
        out.append(item)
        if resolved != m["revision"]:
            failures.append(m["name"])
    ART.mkdir(parents=True, exist_ok=True)
    (ART / "source_audit.json").write_text(json.dumps({"checked_at": utc(), "sources": out}, indent=2) + "\n")
    status("SOURCE_AUDIT", "PASS" if not failures else "FAIL", {"failed": failures})
    if failures:
        raise SystemExit("Pinned revision mismatch: " + ", ".join(failures))

def download(names):
    audit()
    manifest = {"created_at": utc(), "sources": []}
    for m in REGISTRY["sources"]:
        if m["name"] not in names:
            continue
        target = ART / "sources" / m["name"]
        try:
            local = Path(snapshot_download(repo_id=m["repo_id"], repo_type="model",
                revision=m["revision"], local_dir=str(target), token=os.getenv("HF_TOKEN")))
            files = []
            for p in sorted(local.rglob("*")):
                if p.is_file() and ".cache" not in p.parts:
                    files.append({"path": str(p.relative_to(local)), "size": p.stat().st_size, "sha256": sha256(p)})
            manifest["sources"].append({"name": m["name"], "revision": m["revision"],
                "license": m["license"], "files": files, "status": "VERIFIED"})
            status("DOWNLOAD_" + m["name"].upper(), "PASS", {"file_count": len(files)})
        except Exception as e:
            manifest["sources"].append({"name": m["name"], "status": "BLOCKED", "error": str(e)})
            status("DOWNLOAD_" + m["name"].upper(), "BLOCKED", {"error": str(e)})
    (ART / "download_manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    blocked = [x["name"] for x in manifest["sources"] if x["status"] != "VERIFIED"]
    if blocked:
        raise SystemExit("Some downloads are blocked: " + ", ".join(blocked))

def verify_sources():
    mf = ART / "download_manifest.json"
    if not mf.exists():
        raise SystemExit("Run download first.")
    problems = []
    for source in json.loads(mf.read_text())["sources"]:
        base = ART / "sources" / source["name"]
        for f in source.get("files", []):
            p = base / f["path"]
            if not p.is_file() or p.stat().st_size != f["size"] or sha256(p) != f["sha256"]:
                problems.append(source["name"] + "/" + f["path"])
    status("DOWNLOAD_VERIFIED", "PASS" if not problems else "FAIL", {"problems": problems})
    if problems:
        raise SystemExit("Checksum verification failed: " + ", ".join(problems))

def prepare_student():
    if not (ART / "sources" / "qwen").exists():
        raise SystemExit("Download the Qwen base first.")
    record = {"student": REGISTRY["student_target"]["name"],
        "base_model": REGISTRY["student_target"]["base_model"],
        "base_revision": next(x["revision"] for x in REGISTRY["sources"] if x["name"] == "qwen"),
        "strategy": "single-student-finetune", "training_state": "NOT_STARTED",
        "dataset_manifest_required": True, "created_at": utc()}
    (ART / "student_build_record.json").write_text(json.dumps(record, indent=2) + "\n")
    status("STUDENT_PREPARED", "PASS", {"training_state": "NOT_STARTED"})
    print("Student skeleton prepared. This is NOT a trained model.")

def verify_release(checkpoint):
    cp = Path(checkpoint)
    required = [cp / "config.json", ART / "dataset_manifest.json", ART / "training_report.json",
        ART / "evaluation_report.json", ART / "inference_smoke_test.json", ART / "provenance.json"]
    missing = [str(p) for p in required if not p.exists()]
    if not cp.exists() or not any(p.is_file() and p.suffix in {".safetensors", ".bin"} for p in cp.rglob("*")):
        missing.append(str(cp) + " (no model weight file)")
    if missing:
        status("RELEASE", "BLOCKED", {"missing": missing})
        raise SystemExit("RELEASE BLOCKED; missing: " + ", ".join(missing))
    train = json.loads((ART / "training_report.json").read_text())
    evaluation = json.loads((ART / "evaluation_report.json").read_text())
    smoke = json.loads((ART / "inference_smoke_test.json").read_text())
    if train.get("completed") is not True or evaluation.get("passed") is not True or smoke.get("passed") is not True:
        status("RELEASE", "BLOCKED", {"reason": "training/evaluation/inference gate failed"})
        raise SystemExit("RELEASE BLOCKED; evidence must explicitly pass.")
    checksums = []
    for p in sorted(cp.rglob("*")):
        if p.is_file():
            checksums.append({"path": str(p.relative_to(cp)), "size": p.stat().st_size, "sha256": sha256(p)})
    (cp / "CHECKSUMS.sha256.json").write_text(json.dumps(checksums, indent=2) + "\n")
    status("RELEASE", "PASS", {"checkpoint": str(cp), "files": len(checksums)})
    data = json.loads(STATUS.read_text())
    data["overall"] = "MODEL COMPLETED"
    data["release_message"] = "RELEASE DONE — MODEL COMPLETED"
    STATUS.write_text(json.dumps(data, indent=2) + "\n")
    print("RELEASE DONE — MODEL COMPLETED")

def publish(repo, checkpoint):
    cp = Path(checkpoint)
    if cp.resolve() != (ART / "openvoicelabs" / "student").resolve():
        raise SystemExit("Only artifacts/openvoicelabs/student may be published.")
    verify_release(cp)
    upload_folder(folder_path=str(cp), repo_id=repo, repo_type="model",
        path_in_repo="openvoicelabs-student", commit_message="Publish verified OpenVoiceLabs student model")

def main():
    p = argparse.ArgumentParser()
    s = p.add_subparsers(dest="cmd", required=True)
    s.add_parser("audit")
    d = s.add_parser("download"); d.add_argument("--models", nargs="+", choices=[m["name"] for m in REGISTRY["sources"]], required=True)
    s.add_parser("verify-sources"); s.add_parser("prepare-student")
    v = s.add_parser("verify-release"); v.add_argument("--checkpoint", default="research/openvoicelabs-foundation/artifacts/openvoicelabs/student")
    u = s.add_parser("publish"); u.add_argument("--repo", default="Earthaioa/OpenVoiceLabs-Foundation"); u.add_argument("--checkpoint", default="research/openvoicelabs-foundation/artifacts/openvoicelabs/student")
    a = p.parse_args()
    if a.cmd == "audit": audit()
    elif a.cmd == "download": download(a.models)
    elif a.cmd == "verify-sources": verify_sources()
    elif a.cmd == "prepare-student": prepare_student()
    elif a.cmd == "verify-release": verify_release(a.checkpoint)
    elif a.cmd == "publish": publish(a.repo, a.checkpoint)

if __name__ == "__main__":
    main()
