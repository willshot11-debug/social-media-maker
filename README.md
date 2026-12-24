# Social Media Maker (Hybrid Multi-Agent Engine)

Dual-track content & client-acquisition system built to prototype cleanly with Antigravity subagents and graduate into a standalone web app with zero throwaway code.

- **Track A (Viral Organic):** `trend-scout` -> `creative-director` -> `video-engine` -> `qa-reviewer` -> `queue/review.html`
- **Track B (Meta Ad Spec Outreach):** `meta-ad-auditor` -> `creative-director` + `lead-enricher` -> `video-engine` -> `qa-reviewer` -> `cold-email` (draft-only) -> `queue/review.html`

## Quick Start

```powershell
# 1. Initialize SQLite database
py db/state.py init

# 2. Seed sample records (both tracks)
py db/state.py upsert trend samples/trend_dtc_hook.json
py db/state.py upsert ad samples/ad_lumen_skincare.json
py db/state.py upsert spec samples/spec_organic_hooks.json
py db/state.py upsert spec samples/spec_lumen_rebuild.json
py db/state.py upsert draft samples/draft_lumen_outreach.json

# 3. Render 9:16 videos + TTS voiceover + preview GIF + automated QA
node video-engine/scripts/render.mjs samples/spec_organic_hooks.json
node video-engine/scripts/render.mjs samples/spec_lumen_rebuild.json

# 4. Export review queue snapshot & open queue/review.html in your browser
py db/state.py export-queue
```

## Optional Upgrade: Neural Voices (Free)
By default `video-engine/scripts/tts.py` uses `edge-tts` if installed, or falls back offline to Windows built-in `System.Speech`:
```powershell
py -m pip install edge-tts
```

## Directory Map
- `agents/` — framework-agnostic role prompts (`orchestrator`, `trend-scout`, `meta-ad-auditor`, `creative-director`, `qa-reviewer`, `lead-enricher`, `cold-email`)
- `schemas/` — strict JSON schemas (`TrendCard`, `AdTeardown`, `VideoSpec`, `VideoAsset`, `OutreachDraft`)
- `library/` — compounding creative frameworks, hook templates, and niche configs (`dtc-ecommerce`, `local-services`, `_template.json`)
- `video-engine/` — Remotion 9:16 templates (`ViralKinetic`, `ListicleRank`, `SpecAdUpgrade`), TTS adapter, FFmpeg QA gate
- `db/` — SQLite schema (Postgres-ready) + stdlib Python CLI (`state.py`)
- `queue/` — human-in-the-loop review dashboard (`review.html`)
- `samples/` — demo fixtures (clearly marked fictional sample brand for Track B)
