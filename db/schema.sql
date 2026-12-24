-- Social Media Maker — Shared State Schema (SQLite, Postgres-ready)
-- Every table uses text IDs matching schemas/*.json so records migrate 1:1.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS trend_cards (
    id TEXT PRIMARY KEY,
    niche TEXT NOT NULL,
    platform TEXT NOT NULL,
    source_url TEXT,
    title TEXT NOT NULL,
    hook_formula TEXT NOT NULL,
    visual_format TEXT NOT NULL,
    pacing_cuts_per_10s REAL NOT NULL DEFAULT 0,
    target_length_sec INTEGER,
    caption_style TEXT,
    audio_energy TEXT,
    why_it_works TEXT,
    remix_angles_json TEXT NOT NULL, -- JSON array
    tags_json TEXT DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'new',
    captured_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ad_teardowns (
    id TEXT PRIMARY KEY,
    brand_name TEXT NOT NULL,
    website TEXT,
    niche TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'US',
    ad_library_url TEXT,
    ad_format TEXT NOT NULL,
    days_running INTEGER DEFAULT 0,
    hook_summary TEXT,
    cta_text TEXT,
    offer_summary TEXT,
    detected_issues_json TEXT NOT NULL, -- JSON array
    opportunity_score INTEGER NOT NULL CHECK (opportunity_score BETWEEN 0 AND 100),
    suggested_framework TEXT NOT NULL,
    brand_colors_json TEXT DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'new',
    audited_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contacts (
    id TEXT PRIMARY KEY,
    teardown_id TEXT REFERENCES ad_teardowns(id) ON DELETE SET NULL,
    brand_name TEXT NOT NULL,
    website TEXT,
    full_name TEXT,
    role TEXT,
    email TEXT NOT NULL,
    source TEXT,
    verification_status TEXT NOT NULL CHECK (verification_status IN ('verified', 'public_page', 'unverified')),
    discovered_at TEXT NOT NULL,
    UNIQUE(brand_name, email)
);

CREATE TABLE IF NOT EXISTS video_specs (
    id TEXT PRIMARY KEY,
    mode TEXT NOT NULL CHECK (mode IN ('organic', 'spec_ad')),
    source_ref_id TEXT,
    template TEXT NOT NULL,
    framework_id TEXT NOT NULL,
    niche TEXT NOT NULL,
    title TEXT NOT NULL,
    brand_name TEXT,
    target_length_sec INTEGER NOT NULL,
    hooks_json TEXT NOT NULL,
    selected_hook_index INTEGER NOT NULL DEFAULT 0,
    spec_json TEXT NOT NULL, -- full VideoSpec JSON
    status TEXT NOT NULL DEFAULT 'draft',
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS video_assets (
    id TEXT PRIMARY KEY,
    spec_id TEXT NOT NULL REFERENCES video_specs(id) ON DELETE CASCADE,
    mp4_path TEXT NOT NULL,
    preview_gif_path TEXT,
    srt_path TEXT,
    audio_path TEXT,
    duration_sec REAL,
    width INTEGER,
    height INTEGER,
    loudness_lufs REAL,
    qa_score INTEGER DEFAULT 0,
    qa_status TEXT NOT NULL DEFAULT 'pending' CHECK (qa_status IN ('pending', 'pass', 'fail')),
    qa_issues_json TEXT DEFAULT '[]',
    render_cost_usd REAL DEFAULT 0,
    approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected', 'revision_requested')),
    notes TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS outreach_drafts (
    id TEXT PRIMARY KEY,
    teardown_id TEXT NOT NULL REFERENCES ad_teardowns(id) ON DELETE CASCADE,
    video_asset_id TEXT REFERENCES video_assets(id) ON DELETE SET NULL,
    brand_name TEXT,
    recipient_name TEXT,
    recipient_role TEXT,
    recipient_email TEXT NOT NULL,
    email_source TEXT,
    verification_status TEXT NOT NULL CHECK (verification_status IN ('verified', 'public_page', 'unverified')),
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    followup_1_subject TEXT,
    followup_1_body TEXT,
    followup_2_body TEXT,
    approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected', 'exported_to_gmail')),
    send_status TEXT NOT NULL DEFAULT 'draft_only',
    reply_sentiment TEXT DEFAULT 'none',
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS performance_metrics (
    id TEXT PRIMARY KEY,
    entity_type TEXT NOT NULL CHECK (entity_type IN ('video_asset', 'outreach_draft')),
    entity_id TEXT NOT NULL,
    metric_name TEXT NOT NULL, -- e.g. hold_rate_3s, avg_watch_sec, ctr, reply_rate
    metric_value REAL NOT NULL,
    recorded_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pipeline_runs (
    id TEXT PRIMARY KEY,
    track TEXT NOT NULL, -- organic | spec_ad | full
    stage TEXT NOT NULL,
    status TEXT NOT NULL,
    summary TEXT,
    started_at TEXT NOT NULL,
    finished_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_trend_niche_status ON trend_cards(niche, status);
CREATE INDEX IF NOT EXISTS idx_ad_score_status ON ad_teardowns(opportunity_score DESC, status);
CREATE INDEX IF NOT EXISTS idx_spec_mode_status ON video_specs(mode, status);
CREATE INDEX IF NOT EXISTS idx_asset_approval ON video_assets(qa_status, approval_status);
CREATE INDEX IF NOT EXISTS idx_draft_approval ON outreach_drafts(approval_status, send_status);
