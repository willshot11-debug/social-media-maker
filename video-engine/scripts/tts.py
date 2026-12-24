#!/usr/bin/env python3
"""Swappable TTS generator for Social Media Maker.

Order of preference:
  1. edge-tts (if installed: `py -m pip install edge-tts`) — free neural voice
  2. Windows built-in System.Speech WAV synthesis (zero dependencies, works offline)

Generates one voiceover file + simple SRT caption file derived from VideoSpec beats.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
import sys
from pathlib import Path


def format_srt_time(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_srt(beats: list[dict], out_path: Path) -> None:
    lines: list[str] = []
    for i, beat in enumerate(beats, start=1):
        lines.append(str(i))
        lines.append(f"{format_srt_time(beat['start_s'])} --> {format_srt_time(beat['end_s'])}")
        lines.append(beat["voiceover"].strip())
        lines.append("")
    out_path.write_text("\n".join(lines), encoding="utf-8")


def try_edge_tts(text: str, voice: str, out_mp3: Path) -> bool:
    try:
        import edge_tts  # type: ignore
    except Exception:  # noqa: BLE001 (covers ABI mismatches on brand-new Python versions)
        return False

    try:
        async def _run() -> None:
            communicate = edge_tts.Communicate(text=text, voice=voice, rate="+8%")
            await communicate.save(str(out_mp3))

        asyncio.run(_run())
        return out_mp3.exists() and out_mp3.stat().st_size > 0
    except Exception:  # noqa: BLE001
        return False


def synthesize_windows_sapi(text: str, out_wav: Path, rate: int = 1) -> None:
    safe_text = text.replace("'", "''").replace("\n", " ")
    safe_path = str(out_wav).replace("'", "''")
    ps = (
        "Add-Type -AssemblyName System.Speech; "
        "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
        f"$s.Rate = {rate}; "
        f"$s.SetOutputToWaveFile('{safe_path}'); "
        f"$s.Speak('{safe_text}'); "
        "$s.Dispose();"
    )
    proc = subprocess.run(
        ["powershell", "-NoProfile", "-Command", ps],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0 or not out_wav.exists():
        raise RuntimeError(f"Windows SAPI TTS failed: {proc.stderr or proc.stdout}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate voiceover + SRT from VideoSpec JSON")
    parser.add_argument("spec_json", help="Path to VideoSpec JSON")
    parser.add_argument("--out-dir", required=True, help="Output directory for audio/srt")
    parser.add_argument("--provider", choices=["auto", "edge", "sapi"], default="auto")
    args = parser.parse_args()

    spec = json.loads(Path(args.spec_json).read_text(encoding="utf-8"))
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    full_text = " ".join(b["voiceover"].strip() for b in spec["beats"] if b.get("voiceover"))
    voice = spec.get("voice") or "en-US-AndrewMultilingualNeural"
    spec_id = spec["id"]

    srt_path = out_dir / f"{spec_id}.srt"
    write_srt(spec["beats"], srt_path)

    used_provider = ""
    audio_path: Path

    sapi_rate = 2 if spec.get("loop_seamless") else 1
    if args.provider in ("auto", "edge"):
        mp3_path = out_dir / f"{spec_id}.mp3"
        if try_edge_tts(full_text, voice, mp3_path):
            audio_path = mp3_path
            used_provider = "edge-tts"
        elif args.provider == "edge":
            raise SystemExit("edge-tts is not installed. Run: py -m pip install edge-tts")
        else:
            wav_path = out_dir / f"{spec_id}.wav"
            synthesize_windows_sapi(full_text, wav_path, rate=sapi_rate)
            audio_path = wav_path
            used_provider = "windows-sapi"
    else:
        wav_path = out_dir / f"{spec_id}.wav"
        synthesize_windows_sapi(full_text, wav_path, rate=sapi_rate)
        audio_path = wav_path
        used_provider = "windows-sapi"

    print(
        json.dumps(
            {
                "spec_id": spec_id,
                "provider": used_provider,
                "audio_path": str(audio_path),
                "srt_path": str(srt_path),
            }
        )
    )


if __name__ == "__main__":
    main()
