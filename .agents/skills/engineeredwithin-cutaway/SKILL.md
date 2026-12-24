---
name: engineeredwithin-cutaway
description: Production style guide and verification checklist for creating @engineeredwithin1-inspired mechanical cutaway explainer videos (both 2D/SVG Remotion presentations and 3D Blender/CAD X-ray renders).
---

# EngineeredWithin Cutaway Skill

Use this skill whenever designing, scripting, critiquing, or rendering mechanical "how stuff works" videos for **Social Media Maker**.

## Signature Aesthetic ("The Engineering You Never See")
1. **X-Ray / Cross-Section First**: Slice the outer housing open cleanly from Frame 0. Show internal moving components right away—never waste 2 seconds on a logo, intro title fade, or external product beauty shot.
2. **Stylized Clarity Over Photoreal Clutter**: Use crisp silhouettes, bold separation, clean cutaway bevels (or sharp geometric 2D schematics / voxel-shaded 3D blocks in Blender), dark studio backdrop, and high-contrast rim accents so every tooth, pin, and shaft reads on a phone screen.
3. **Slow, Hypnotic, Deliberate Pacing**: Prioritize smooth, watchable energy transfer over chaotic whip-pans. Viewers should be able to trace `Part A -> Part B -> Part C` **on mute** in one watch.
4. **Strict Color-to-Physics Grammar** (never swap meanings mid-video):
   - **Cool Blue / Cyan (`#38BDF8`)**: intake air, hydraulic fluid pressure, oil film, cooling flow, released gap
   - **Warm Orange / Amber (`#FF6B2B` / `#F59E0B`)**: engine torque, combustion, exhaust heat, dry friction, active force
   - **Red (`#EF4444`)**: extreme thermal overlay (hard stops / overheating / failure zone)
   - **Emerald Green (`#10B981`)**: locked/engaged 1:1 drive, healthy clearance, retracted seal, steady equilibrium
   - **Steel Gray (`#94A3B8`)**: coasting/disconnected, cool metal casing, neutral structure
5. **Educational Minimalism**:
   - Every visual beat answers *"what causes the next part to move?"*
   - Keep on-screen headlines `<= 8 words`.
   - Use one active **spotlight ring / highlight** and live numeric telemetry (RPM, PSI, °F, ratio, oil film µm) instead of textbook paragraphs.
   - Include a bottom **Part Contribution Chain** (`A -> B -> C -> D`) that lights up step by step.
6. **Sound Design Direction** (when audio/SFX tools are enabled):
   - Pair key mechanical transitions with crisp, restrained foley cues (soft valve click, pneumatic hiss, subtle bearing hum, metallic latch) and calm, authoritative narration.

## Mandatory Council Accuracy Gate
Before rendering any cutaway video, run the 3-agent conferring council (`agents/branch-councils.md`):
- **`engineering-accuracy-reviewer`**: Verify real material names (`cast-iron rotor`, not steel), real physical quantities (`torque` for clutches, not HP), true idle/straight-line behavior (spider gears locked motionless on straight drive), and zero fake analogies.
- **`slop-detector-editor`**: Veto cliché hooks (*"mind-blowing"*, *"secrets mechanics hide"*, *"hey guys"*), ensure Frame 0 shows real motion, and verify spoken narration stays tight (`<= 24 words` for 9s loops; `~14–20 words/chapter` for 28s presentations).
- **`mechanical-visual-reviewer`**: Verify shafts are physically connected, gears mesh cleanly, no floating parts, readable on mute inside 9:16 safe zones (top `160px`, bottom `300px`, sides `60px`).

## 3D Upgrade Path (Blender / CAD)
When Blender and the official **Blender** / **CAD** plugins are connected:
1. Build dimensionally true meshing parts (involute gears, housing cutaways, eccentric shafts) via parametric CAD or Blender Python (`bpy`).
2. Apply an animated boolean cutaway box + beveled metallic or crisp pixel/voxel-shaded materials.
3. Render orthographic/telephoto camera cuts at `1080×1920`, `30fps`, composite telemetry + kinetic captions + part-chain strip inside `video-engine/` Remotion templates.

## Post-Render Visual Inspection (Non-Negotiable)
Always inspect rendered frames across every chapter before approval:
- Confirm sans-serif typography loaded (no serif fallback).
- Confirm zero text overlap with diagram labels or Reels/TikTok safe zones.
- Confirm numbers and states in telemetry bars match the narration word-for-word.
- Run `py db/state.py export-queue` and leave `approval_status = "pending"` for human sign-off.
