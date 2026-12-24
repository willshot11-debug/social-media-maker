# Overnight Development Playbook

Use this workflow before going to sleep so **Social Media Maker** progresses cleanly on a dedicated Git branch, keeps human approval gates ON, and leaves you a morning report.

## 1. Before You Sleep (1-Minute Checklist)
1. **Keep Windows awake while plugged in** (screen off is fine): *Settings -> System -> Power & battery -> Screen and sleep*.
2. **Start on a clean git checkpoint** (`git status` clean on `main`).
3. **Paste the `/goal` prompt below** into Antigravity.

## 2. Copy-Paste `/goal` Prompt

```text
/goal Work inside C:\Users\whenr\.gemini\antigravity\scratch\social-media-maker on a new branch named overnight/tonight (never commit directly to main and never push).

Build the next batch of 2-3 high-craft "How Stuff Works — Car Engines" 28-second MechanicalPresentation videos (prioritize: Cold-Start Bearing Oil Film, Hydraulic Force Multiplication / Pascal's Law Part 2, and Rotary/Wankel Engine).

Rules:
1. Run the Branch A + C conferring council (engineering-accuracy-reviewer, slop-detector-editor, mechanical-visual-reviewer) in parallel before building any diagram. Incorporate every fix or veto weak concepts.
2. Save approved council decisions to library/council-log-tonight.md and save VideoSpec JSONs to specs/ (status: "ready_to_render").
3. Add animated SVG diagrams to video-engine/src/components/PresentationDiagrams.tsx, register any new diagram_type values in schemas/video-spec.json and video-engine/src/types.ts, and verify `npm --prefix video-engine run typecheck` passes with 0 errors.
4. Render each approved spec (max 3 renders) with `powershell -ExecutionPolicy Bypass -File scripts\overnight-checkpoint.ps1 -MaxRenders 3 -NoBranchSwitch`.
5. Visually inspect rendered frames across all chapters for font clarity, safe zones, zero overlaps, and accurate motion. Fix any visual bug and re-render once.
6. Refresh queue/queue-data.js, keep all videos approval_status=pending and any outreach draft_only (NEVER send emails or post publicly), commit clean checkpoints to overnight/tonight, and write a concise summary at the top of queue/morning-report.md.
```

## 3. Morning Review (5 Minutes)
```powershell
# 1. Watch new videos & review drafts
Start-Process .\queue\review.html

# 2. Read the morning briefing
Get-Content .\queue\morning-report.md

# 3. Inspect overnight changes vs main
git status
git log main..HEAD --oneline
git diff --stat main...HEAD

# 4. Keep changes:
git checkout main; git merge overnight/tonight

# OR discard safely:
git checkout main; git branch -D overnight/tonight
```
