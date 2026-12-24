#!/usr/bin/env python3
"""Minimal SQLite state CLI for Social Media Maker.

Zero external dependencies (stdlib only). Used by Antigravity subagents today
and easily wrapped by a standalone REST/worker backend later.
"""

from __future__ import annotations

import argparse
import json
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "data" / "social_media_maker.db"
SCHEMA_PATH = ROOT / "db" / "schema.sql"
QUEUE_DATA_JS = ROOT / "queue" / "queue-data.js"


def utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def connect() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db() -> None:
    sql = SCHEMA_PATH.read_text(encoding="utf-8")
    with connect() as conn:
        conn.executescript(sql)
    print(f"Initialized DB at {DB_PATH}")


def _load_json(path: str) -> dict[str, Any]:
    return json.loads(Path(path).read_text(encoding="utf-8"))


def _require(data: dict[str, Any], fields: list[str]) -> None:
    missing = [f for f in fields if f not in data or data[f] is None]
    if missing:
        raise SystemExit(f"Missing required fields: {', '.join(missing)}")


def upsert_trend(data: dict[str, Any]) -> None:
    _require(data, ["id", "niche", "platform", "title", "hook_formula", "visual_format", "remix_angles"])
    captured_at = data.get("captured_at") or utc_now()
    with connect() as conn:
        conn.execute(
            """
            INSERT INTO trend_cards (
                id, niche, platform, source_url, title, hook_formula, visual_format,
                pacing_cuts_per_10s, target_length_sec, caption_style, audio_energy,
                why_it_works, remix_angles_json, tags_json, status, captured_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                niche=excluded.niche, platform=excluded.platform, source_url=excluded.source_url,
                title=excluded.title, hook_formula=excluded.hook_formula, visual_format=excluded.visual_format,
                pacing_cuts_per_10s=excluded.pacing_cuts_per_10s, target_length_sec=excluded.target_length_sec,
                caption_style=excluded.caption_style, audio_energy=excluded.audio_energy,
                why_it_works=excluded.why_it_works, remix_angles_json=excluded.remix_angles_json,
                tags_json=excluded.tags_json, status=excluded.status
            """,
            (
                data["id"],
                data["niche"],
                data["platform"],
                data.get("source_url", ""),
                data["title"],
                data["hook_formula"],
                data["visual_format"],
                data.get("pacing_cuts_per_10s", 0),
                data.get("target_length_sec", 25),
                data.get("caption_style", ""),
                data.get("audio_energy", "punchy"),
                data.get("why_it_works", ""),
                json.dumps(data["remix_angles"]),
                json.dumps(data.get("tags", [])),
                data.get("status", "new"),
                captured_at,
            ),
        )
    print(f"Upserted trend_card: {data['id']}")


def upsert_ad(data: dict[str, Any]) -> None:
    _require(data, ["id", "brand_name", "niche", "ad_format", "detected_issues", "opportunity_score", "suggested_framework"])
    audited_at = data.get("audited_at") or utc_now()
    with connect() as conn:
        conn.execute(
            """
            INSERT INTO ad_teardowns (
                id, brand_name, website, niche, country, ad_library_url, ad_format,
                days_running, hook_summary, cta_text, offer_summary, detected_issues_json,
                opportunity_score, suggested_framework, brand_colors_json, status, audited_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                brand_name=excluded.brand_name, website=excluded.website, niche=excluded.niche,
                country=excluded.country, ad_library_url=excluded.ad_library_url, ad_format=excluded.ad_format,
                days_running=excluded.days_running, hook_summary=excluded.hook_summary,
                cta_text=excluded.cta_text, offer_summary=excluded.offer_summary,
                detected_issues_json=excluded.detected_issues_json,
                opportunity_score=excluded.opportunity_score,
                suggested_framework=excluded.suggested_framework,
                brand_colors_json=excluded.brand_colors_json, status=excluded.status
            """,
            (
                data["id"],
                data["brand_name"],
                data.get("website", ""),
                data["niche"],
                data.get("country", "US"),
                data.get("ad_library_url", ""),
                data["ad_format"],
                data.get("days_running", 0),
                data.get("hook_summary", ""),
                data.get("cta_text", ""),
                data.get("offer_summary", ""),
                json.dumps(data["detected_issues"]),
                int(data["opportunity_score"]),
                data["suggested_framework"],
                json.dumps(data.get("brand_colors", {})),
                data.get("status", "new"),
                audited_at,
            ),
        )
    print(f"Upserted ad_teardown: {data['id']} (score={data['opportunity_score']})")


def upsert_spec(data: dict[str, Any]) -> None:
    _require(data, ["id", "mode", "template", "framework_id", "niche", "title", "target_length_sec", "hooks", "beats"])
    created_at = data.get("created_at") or utc_now()
    with connect() as conn:
        conn.execute(
            """
            INSERT INTO video_specs (
                id, mode, source_ref_id, template, framework_id, niche, title,
                brand_name, target_length_sec, hooks_json, selected_hook_index,
                spec_json, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                mode=excluded.mode, source_ref_id=excluded.source_ref_id,
                template=excluded.template, framework_id=excluded.framework_id,
                niche=excluded.niche, title=excluded.title, brand_name=excluded.brand_name,
                target_length_sec=excluded.target_length_sec, hooks_json=excluded.hooks_json,
                selected_hook_index=excluded.selected_hook_index, spec_json=excluded.spec_json,
                status=excluded.status
            """,
            (
                data["id"],
                data["mode"],
                data.get("source_ref_id", ""),
                data["template"],
                data["framework_id"],
                data["niche"],
                data["title"],
                data.get("brand_name", ""),
                int(data["target_length_sec"]),
                json.dumps(data["hooks"]),
                int(data.get("selected_hook_index", 0)),
                json.dumps(data),
                data.get("status", "draft"),
                created_at,
            ),
        )
    print(f"Upserted video_spec: {data['id']} ({data['template']})")


def upsert_asset(data: dict[str, Any]) -> None:
    _require(data, ["id", "spec_id", "mp4_path", "qa_status"])
    created_at = data.get("created_at") or utc_now()
    with connect() as conn:
        conn.execute(
            """
            INSERT INTO video_assets (
                id, spec_id, mp4_path, preview_gif_path, srt_path, audio_path,
                duration_sec, width, height, loudness_lufs, qa_score, qa_status,
                qa_issues_json, render_cost_usd, approval_status, notes, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                mp4_path=excluded.mp4_path, preview_gif_path=excluded.preview_gif_path,
                srt_path=excluded.srt_path, audio_path=excluded.audio_path,
                duration_sec=excluded.duration_sec, width=excluded.width, height=excluded.height,
                loudness_lufs=excluded.loudness_lufs, qa_score=excluded.qa_score,
                qa_status=excluded.qa_status, qa_issues_json=excluded.qa_issues_json,
                render_cost_usd=excluded.render_cost_usd, approval_status=excluded.approval_status,
                notes=excluded.notes
            """,
            (
                data["id"],
                data["spec_id"],
                data["mp4_path"],
                data.get("preview_gif_path", ""),
                data.get("srt_path", ""),
                data.get("audio_path", ""),
                data.get("duration_sec"),
                data.get("width"),
                data.get("height"),
                data.get("loudness_lufs"),
                int(data.get("qa_score", 0)),
                data["qa_status"],
                json.dumps(data.get("qa_issues", [])),
                float(data.get("render_cost_usd", 0)),
                data.get("approval_status", "pending"),
                data.get("notes", ""),
                created_at,
            ),
        )
    print(f"Upserted video_asset: {data['id']} (qa={data['qa_status']})")


def upsert_draft(data: dict[str, Any]) -> None:
    _require(data, ["id", "teardown_id", "recipient_email", "verification_status", "subject", "body"])
    created_at = data.get("created_at") or utc_now()
    with connect() as conn:
        conn.execute(
            """
            INSERT INTO outreach_drafts (
                id, teardown_id, video_asset_id, brand_name, recipient_name, recipient_role,
                recipient_email, email_source, verification_status, subject, body,
                followup_1_subject, followup_1_body, followup_2_body,
                approval_status, send_status, reply_sentiment, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                video_asset_id=excluded.video_asset_id, brand_name=excluded.brand_name,
                recipient_name=excluded.recipient_name, recipient_role=excluded.recipient_role,
                recipient_email=excluded.recipient_email, email_source=excluded.email_source,
                verification_status=excluded.verification_status, subject=excluded.subject,
                body=excluded.body, followup_1_subject=excluded.followup_1_subject,
                followup_1_body=excluded.followup_1_body, followup_2_body=excluded.followup_2_body,
                approval_status=excluded.approval_status, send_status=excluded.send_status,
                reply_sentiment=excluded.reply_sentiment
            """,
            (
                data["id"],
                data["teardown_id"],
                data.get("video_asset_id"),
                data.get("brand_name", ""),
                data.get("recipient_name", ""),
                data.get("recipient_role", ""),
                data["recipient_email"],
                data.get("email_source", ""),
                data["verification_status"],
                data["subject"],
                data["body"],
                data.get("followup_1_subject", ""),
                data.get("followup_1_body", ""),
                data.get("followup_2_body", ""),
                data.get("approval_status", "pending"),
                data.get("send_status", "draft_only"),
                data.get("reply_sentiment", "none"),
                created_at,
            ),
        )
    print(f"Upserted outreach_draft: {data['id']} ({data['recipient_email']})")


def list_table(table: str) -> None:
    allowed = {"trend_cards", "ad_teardowns", "contacts", "video_specs", "video_assets", "outreach_drafts", "pipeline_runs"}
    if table not in allowed:
        raise SystemExit(f"Table must be one of: {', '.join(sorted(allowed))}")
    with connect() as conn:
        rows = [dict(r) for r in conn.execute(f"SELECT * FROM {table} ORDER BY rowid DESC")]
    print(json.dumps(rows, indent=2))


def set_status(table: str, record_id: str, column: str, value: str) -> None:
    allowed_tables = {
        "trend_cards": {"status"},
        "ad_teardowns": {"status"},
        "video_specs": {"status"},
        "video_assets": {"approval_status", "qa_status"},
        "outreach_drafts": {"approval_status", "send_status", "reply_sentiment"},
    }
    if table not in allowed_tables or column not in allowed_tables[table]:
        raise SystemExit(f"Invalid table/column: {table}.{column}")
    with connect() as conn:
        cur = conn.execute(f"UPDATE {table} SET {column} = ? WHERE id = ?", (value, record_id))
        if cur.rowcount == 0:
            raise SystemExit(f"No row found in {table} with id={record_id}")
    print(f"Updated {table}.{column} = {value} for {record_id}")


def export_queue() -> None:
    """Exports a self-contained JS snapshot loaded directly by queue/review.html."""
    with connect() as conn:
        def fetch(sql: str) -> list[dict[str, Any]]:
            return [dict(r) for r in conn.execute(sql)]

        payload = {
            "generated_at": utc_now(),
            "trend_cards": fetch("SELECT * FROM trend_cards ORDER BY captured_at DESC"),
            "ad_teardowns": fetch("SELECT * FROM ad_teardowns ORDER BY opportunity_score DESC"),
            "video_specs": fetch("SELECT * FROM video_specs ORDER BY created_at DESC"),
            "video_assets": fetch("SELECT * FROM video_assets ORDER BY created_at DESC"),
            "outreach_drafts": fetch("SELECT * FROM outreach_drafts ORDER BY created_at DESC"),
        }

    # Normalize relative paths from queue/ for easy local browser playback
    for asset in payload["video_assets"]:
        for key in ("mp4_path", "preview_gif_path", "srt_path", "audio_path"):
            val = asset.get(key) or ""
            if val:
                p = Path(val)
                if p.is_absolute():
                    try:
                        asset[f"{key}_rel"] = "../" + p.relative_to(ROOT).as_posix()
                    except ValueError:
                        asset[f"{key}_rel"] = p.as_uri()
                else:
                    asset[f"{key}_rel"] = "../" + val.replace("\\", "/")

    QUEUE_DATA_JS.parent.mkdir(parents=True, exist_ok=True)
    QUEUE_DATA_JS.write_text(
        "window.QUEUE_DATA = " + json.dumps(payload, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"Exported review queue snapshot -> {QUEUE_DATA_JS}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Social Media Maker SQLite state CLI")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("init", help="Create/migrate SQLite database")

    p_up = sub.add_parser("upsert", help="Upsert a JSON record file")
    p_up.add_argument("entity", choices=["trend", "ad", "spec", "asset", "draft"])
    p_up.add_argument("file", help="Path to JSON file")

    p_ls = sub.add_parser("list", help="List rows in a table as JSON")
    p_ls.add_argument("table")

    p_st = sub.add_parser("set-status", help="Update a status column")
    p_st.add_argument("table")
    p_st.add_argument("id")
    p_st.add_argument("column")
    p_st.add_argument("value")

    sub.add_parser("export-queue", help="Write queue/queue-data.js for queue/review.html")

    args = parser.parse_args()
    if args.cmd == "init":
        init_db()
    elif args.cmd == "upsert":
        data = _load_json(args.file)
        dispatch = {
            "trend": upsert_trend,
            "ad": upsert_ad,
            "spec": upsert_spec,
            "asset": upsert_asset,
            "draft": upsert_draft,
        }
        dispatch[args.entity](data)
    elif args.cmd == "list":
        list_table(args.table)
    elif args.cmd == "set-status":
        set_status(args.table, args.id, args.column, args.value)
    elif args.cmd == "export-queue":
        export_queue()
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()
