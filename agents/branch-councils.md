# Branch Council Protocol (Anti-AI-Slop Consensus System)

No video idea, spec ad, or cold email goes straight from one agent to production. Every branch requires a **multi-agent conferring round** with explicit **Veto Power** so only resourceful, accurate, genuinely watchable outputs get rendered or drafted.

## Branch A — Organic Idea & Concept Council
| Role | Agent | Focus | Veto Trigger |
| --- | --- | --- | --- |
| Proposer | `trend-scout` | High-retention format DNA, loop structure, real viewer curiosity | Missing clear payoff or loop re-entry |
| Fact & Utility Critic | `engineering-accuracy-reviewer` | Mechanical accuracy, real-world intuition, zero jargon overload | Physically wrong motion, misleading analogy, or "cool soundbite" with zero actual insight |
| Anti-Slop Editor | `slop-detector-editor` | Hook originality, pacing, human tone, rewatchability | Generic AI phrasing ("mind-blowing", "game-changer"), boring listicle fluff, weak first 2s |

**Gate**: Requires `accuracy_score >= 8/10`, `anti_slop_score >= 8/10`, and `0` active vetoes before moving to Branch C.

## Branch B — Meta Ad & Spec Outreach Council
| Role | Agent | Focus | Veto Trigger |
| --- | --- | --- | --- |
| Opportunity Scout | `meta-ad-auditor` | Verifiable creative gaps in active Meta ads | Score `< 55` or guessed/unverifiable ad weaknesses |
| Offer & Angle Strategist | `offer-strategist` | Matches the spec ad rebuild to a real conversion lever | Pretty redesign that ignores the buyer objection or offer |
| Outreach Editor | `slop-detector-editor` + `cold-email` | Crisp, human <110-word draft with zero spam phrasing | Template agency fluff, fake metrics, unverified email |

**Gate**: Draft-only always (`approval_status = "pending"`). Zero auto-sending.

## Branch C — Production & Visual Craft Council
| Role | Agent | Focus | Veto Trigger |
| --- | --- | --- | --- |
| Script & Beat Designer | `creative-director` | Tight beats, 3 distinct hooks, exact timing for 8–10s loops | Over 24 spoken words for 9s loop or >8 words on-screen/beat |
| Mechanical Craft Reviewer | `mechanical-visual-reviewer` | SVG/diagram kinematics match the real machine; zero clutter | Floating parts, wrong rotation direction, unreadable labels |
| Final Render QA | `qa-reviewer` | Automated FFmpeg/ffprobe + frame-by-frame visual inspection | Wrong resolution, missing audio, clipped text, font fallback |

## Conferring Output Format
Every council member returns a short structured critique:
- `verdict`: `APPROVE` | `REVISE` | `KILL`
- `score`: `1–10`
- `what_works`: 1–2 concrete strengths
- `issues`: specific flaws (no vague feedback)
- `exact_fix`: concrete rewrite/diagram change to earn approval
