#!/usr/bin/env python3
"""Automated QA gate for rendered Social Media Maker MP4 assets."""

from __future__ import annotations

import argparse
import json
import subprocess
from datetime import datetime, timezone
from pathlib import Path


def probe_video(ffprobe_bin: str, mp4_path: Path) -> dict:
    proc = subprocess.run(
        [
            ffprobe_bin,
            "-v",
            "error",
            "-show_entries",
            "format=duration,size:stream=codec_type,width,height",
            "-of",
            "json",
            str(mp4_path),
        ],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"ffprobe failed: {proc.stderr}")
    return json.loads(proc.stdout)


def main() -> None:
    parser = argparse.ArgumentParser(description="QA-check rendered MP4 and emit VideoAsset JSON")
    parser.add_argument("--spec", required=True)
    parser.add_argument("--mp4", required=True)
    parser.add_argument("--gif", default="")
    parser.add_argument("--srt", default="")
    parser.add_argument("--audio", default="")
    parser.add_argument("--ffprobe", default="ffprobe")
    parser.add_argument("--out", required=True, help="Output VideoAsset JSON path")
    args = parser.parse_args()

    spec = json.loads(Path(args.spec).read_text(encoding="utf-8"))
    mp4 = Path(args.mp4)
    issues: list[str] = []
    score = 100
    duration = 0.0
    width = 0
    height = 0
    has_audio = False

    if not mp4.exists() or mp4.stat().st_size < 10_000:
        issues.append("MP4 file missing or suspiciously small")
        score -= 60
    else:
        try:
            meta = probe_video(args.ffprobe, mp4)
            duration = float(meta.get("format", {}).get("duration", 0))
            streams = meta.get("streams", [])
            for s in streams:
                if s.get("codec_type") == "video":
                    width = int(s.get("width", 0))
                    height = int(s.get("height", 0))
                elif s.get("codec_type") == "audio":
                    has_audio = True

            if (width, height) != (1080, 1920):
                issues.append(f"Expected 1080x1920 vertical video, got {width}x{height}")
                score -= 25
            if duration < 8 or duration > 90:
                issues.append(f"Duration {duration:.1f}s outside 8-90s window")
                score -= 20
            if not has_audio:
                issues.append("Missing audio track")
                score -= 20
        except Exception as exc:  # noqa: BLE001
            issues.append(f"ffprobe check failed: {exc}")
            score -= 15

    # Editorial spec checks
    long_headlines = [b["id"] for b in spec.get("beats", []) if len(b.get("on_screen_text", "").split()) > 10]
    if long_headlines:
        issues.append(f"Headline exceeds 10 words on beats: {', '.join(long_headlines)}")
        score -= 10
    if len(spec.get("hooks", [])) < 3:
        issues.append("Spec should include 3 hook variations")
        score -= 5

    score = max(0, min(100, score))
    qa_status = "pass" if score >= 80 and mp4.exists() else "fail"

    asset = {
        "id": f"asset_{spec['id'].removeprefix('spec_')}",
        "spec_id": spec["id"],
        "mp4_path": str(mp4),
        "preview_gif_path": args.gif,
        "srt_path": args.srt,
        "audio_path": args.audio,
        "duration_sec": round(duration, 2),
        "width": width,
        "height": height,
        "qa_score": score,
        "qa_status": qa_status,
        "qa_issues": issues,
        "render_cost_usd": 0.0,
        "approval_status": "pending",
        "created_at": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
    }
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(asset, indent=2), encoding="utf-8")
    print(json.dumps(asset, indent=2))


if __name__ == "__main__":
    main()
