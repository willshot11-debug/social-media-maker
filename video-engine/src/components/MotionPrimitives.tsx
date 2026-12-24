import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { VideoBeat, VideoTheme } from "../types";

export const Backdrop: React.FC<{ theme: VideoTheme; loop?: boolean }> = ({
  theme,
  loop = false,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const loopPhase = (frame / Math.max(durationInFrames - 1, 1)) * Math.PI * 2;
  const driftX = loop
    ? Math.sin(loopPhase) * 60
    : interpolate(frame, [0, Math.max(durationInFrames, 1)], [-60, 60]);
  const driftY = loop
    ? Math.sin(loopPhase) * 45
    : interpolate(frame, [0, Math.max(durationInFrames, 1)], [40, -50]);
  const pulse = loop ? Math.cos(loopPhase) * 0.08 + 1 : Math.sin(frame / 18) * 0.08 + 1;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.background,
        overflow: "hidden",
        fontFamily:
          'Inter, "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, sans-serif',
      }}
    >
      {/* Subtle diagonal grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 45%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 45%, black 35%, transparent 100%)",
        }}
      />
      {/* Accent orb top-right */}
      <div
        style={{
          position: "absolute",
          top: -180 + driftY,
          right: -140 + driftX,
          width: 680,
          height: 680,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.accent}55 0%, ${theme.accent}00 68%)`,
          transform: `scale(${pulse})`,
          filter: "blur(12px)",
        }}
      />
      {/* Secondary cool orb bottom-left */}
      <div
        style={{
          position: "absolute",
          bottom: -220 - driftY,
          left: -200 - driftX,
          width: 640,
          height: 640,
          borderRadius: "50%",
          background: `radial-gradient(circle, #38BDF840 0%, #38BDF800 70%)`,
          filter: "blur(16px)",
        }}
      />
    </AbsoluteFill>
  );
};

export const TopProgressBar: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const pct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames - 1)) * 100));

  return (
    <div
      style={{
        position: "absolute",
        top: 64,
        left: 72,
        right: 72,
        height: 8,
        borderRadius: 999,
        backgroundColor: "rgba(255,255,255,0.16)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: "100%",
          borderRadius: 999,
          backgroundColor: accent,
          boxShadow: `0 0 18px ${accent}`,
        }}
      />
    </div>
  );
};

export const HeaderPill: React.FC<{
  label: string;
  accent: string;
  brand?: string;
}> = ({ label, accent, brand }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 108,
        left: 72,
        right: 72,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "12px 24px",
          borderRadius: 999,
          backgroundColor: "rgba(255,255,255,0.09)",
          border: `1.5px solid ${accent}88`,
          color: "#FFFFFF",
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: 1.5,
          textTransform: "uppercase",
        }}
      >
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: accent,
            boxShadow: `0 0 12px ${accent}`,
          }}
        />
        {label}
      </div>
      {brand ? (
        <div
          style={{
            color: "rgba(255,255,255,0.72)",
            fontSize: 28,
            fontWeight: 600,
            letterSpacing: 0.4,
          }}
        >
          {brand}
        </div>
      ) : null}
    </div>
  );
};

/** Word-highlighted kinetic captions sitting cleanly above TikTok/Reels bottom UI */
export const KineticCaptionBar: React.FC<{
  text: string;
  beatDurationFrames: number;
  bottom?: number;
  accent: string;
  textColor: string;
}> = ({ text, beatDurationFrames, bottom = 300, accent, textColor }) => {
  const frame = useCurrentFrame();
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  const progress = Math.min(0.999, Math.max(0, frame / Math.max(1, beatDurationFrames)));
  const activeIdx = Math.floor(progress * words.length);
  // Show a punchy 6-word rolling window so captions stay large and readable
  const windowSize = 6;
  const start = Math.floor(activeIdx / windowSize) * windowSize;
  const visible = words.slice(start, start + windowSize);

  return (
    <div
      style={{
        position: "absolute",
        bottom,
        left: 72,
        right: 72,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(8, 12, 22, 0.82)",
          border: "1.5px solid rgba(255,255,255,0.14)",
          borderRadius: 28,
          padding: "22px 32px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "10px 14px",
          maxWidth: 920,
          boxShadow: "0 18px 48px rgba(0,0,0,0.42)",
        }}
      >
        {visible.map((word, idx) => {
          const globalIdx = start + idx;
          const isCurrent = globalIdx === activeIdx;
          const isPast = globalIdx < activeIdx;
          return (
            <span
              key={`${globalIdx}-${word}`}
              style={{
                fontSize: 44,
                fontWeight: 900,
                lineHeight: 1.15,
                color: isCurrent ? "#0B0F19" : isPast ? textColor : "rgba(255,255,255,0.58)",
                backgroundColor: isCurrent ? accent : "transparent",
                padding: isCurrent ? "4px 14px" : "4px 2px",
                borderRadius: 14,
                transform: isCurrent ? "scale(1.06)" : "scale(1)",
                display: "inline-block",
                textTransform: "uppercase",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const BeatCard: React.FC<{
  beat: VideoBeat;
  theme: VideoTheme;
  index: number;
  total: number;
  durationFrames: number;
}> = ({ beat, theme, index, total, durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.7 },
  });
  const exitOpacity = interpolate(
    frame,
    [Math.max(0, durationFrames - 8), durationFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const scale = interpolate(enter, [0, 1], [0.88, 1]);
  const translateY = interpolate(enter, [0, 1], [48, 0]);
  const surface = theme.surface ?? "#161E2E";

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "210px 76px 470px",
        opacity: exitOpacity,
      }}
    >
      <div
        style={{
          width: "100%",
          transform: `translateY(${translateY}px) scale(${scale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 28,
        }}
      >
        {/* Visual badge */}
        <div
          style={{
            padding: "10px 26px",
            borderRadius: 999,
            backgroundColor: theme.accent,
            color: "#0B0F19",
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1.8,
            textTransform: "uppercase",
            boxShadow: `0 10px 30px ${theme.accent}66`,
          }}
        >
          {beat.label}
        </div>

        {/* Optional big metric callout */}
        {beat.metric ? (
          <div
            style={{
              fontSize: 132,
              fontWeight: 900,
              lineHeight: 0.95,
              color: theme.accent,
              textShadow: `0 12px 36px ${theme.accent}55`,
              letterSpacing: -3,
            }}
          >
            {beat.metric}
          </div>
        ) : null}

        {/* Main kinetic headline */}
        <div
          style={{
            fontSize: beat.visual_kind === "hook_flash" ? 82 : 70,
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: -1.5,
            color: theme.text,
            maxWidth: 910,
            textShadow: "0 10px 30px rgba(0,0,0,0.35)",
          }}
        >
          {beat.on_screen_text}
        </div>

        {/* Side-by-side comparison card */}
        {beat.visual_kind === "split_compare" && (beat.compare_before || beat.compare_after) ? (
          <div
            style={{
              width: "100%",
              display: "flex",
              gap: 24,
              marginTop: 12,
            }}
          >
            <div
              style={{
                flex: 1,
                backgroundColor: "rgba(239, 68, 68, 0.14)",
                border: "2px solid rgba(239, 68, 68, 0.6)",
                borderRadius: 30,
                padding: "30px 26px",
                textAlign: "left",
              }}
            >
              <div
                style={{
                  color: "#FCA5A5",
                  fontSize: 24,
                  fontWeight: 800,
                  letterSpacing: 1.4,
                  marginBottom: 14,
                }}
              >
                BEFORE / CURRENT
              </div>
              <div style={{ color: "#FFFFFF", fontSize: 34, fontWeight: 700, lineHeight: 1.25 }}>
                {beat.compare_before}
              </div>
            </div>
            <div
              style={{
                flex: 1,
                backgroundColor: "rgba(16, 185, 129, 0.16)",
                border: "2px solid rgba(16, 185, 129, 0.7)",
                borderRadius: 30,
                padding: "30px 26px",
                textAlign: "left",
              }}
            >
              <div
                style={{
                  color: "#6EE7B7",
                  fontSize: 24,
                  fontWeight: 800,
                  letterSpacing: 1.4,
                  marginBottom: 14,
                }}
              >
                UPGRADED CONCEPT
              </div>
              <div style={{ color: "#FFFFFF", fontSize: 34, fontWeight: 700, lineHeight: 1.25 }}>
                {beat.compare_after}
              </div>
            </div>
          </div>
        ) : null}

        {/* Optional subtext pill/card */}
        {beat.subtext ? (
          <div
            style={{
              backgroundColor: surface,
              border: "1.5px solid rgba(255,255,255,0.14)",
              borderRadius: 28,
              padding: "26px 36px",
              color: theme.muted ?? "#CBD5E1",
              fontSize: 36,
              fontWeight: 600,
              lineHeight: 1.32,
              maxWidth: 880,
              boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
            }}
          >
            {beat.subtext}
          </div>
        ) : null}

        {/* Step dots */}
        <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              style={{
                width: i === index ? 40 : 12,
                height: 12,
                borderRadius: 999,
                backgroundColor:
                  i === index ? theme.accent : "rgba(255,255,255,0.24)",
              }}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const FooterHandle: React.FC<{ handle?: string }> = ({ handle }) => {
  if (!handle) return null;
  return (
    <div
      style={{
        position: "absolute",
        bottom: 185,
        left: 72,
        right: 72,
        textAlign: "center",
        color: "rgba(255,255,255,0.62)",
        fontSize: 28,
        fontWeight: 700,
        letterSpacing: 0.8,
      }}
    >
      {handle}
    </div>
  );
};
