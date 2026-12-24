import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  Backdrop,
  FooterHandle,
  HeaderPill,
  KineticCaptionBar,
  TopProgressBar,
} from "../components/MotionPrimitives";
import {
  BrakesPresentationDiagram,
  ClutchPresentationDiagram,
  DiffPresentationDiagram,
} from "../components/PresentationDiagrams";
import type { TemplateProps } from "../types";

export const MechanicalPresentation: React.FC<TemplateProps> = ({ spec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  // Determine which beat/chapter is active right now
  let chapterIdx = 0;
  let chapterProgress = 0;
  for (let i = 0; i < spec.beats.length; i++) {
    const b = spec.beats[i];
    if (currentSec >= b.start_s && currentSec <= b.end_s) {
      chapterIdx = i;
      chapterProgress = (currentSec - b.start_s) / Math.max(0.1, b.end_s - b.start_s);
      break;
    }
    if (currentSec > b.end_s) {
      chapterIdx = i;
      chapterProgress = 1;
    }
  }

  const activeBeat = spec.beats[chapterIdx] ?? spec.beats[0];
  const partsChain = spec.parts_chain ?? [];
  const diagramType = spec.diagram_type ?? "clutch_pres";

  return (
    <AbsoluteFill
      style={{
        fontFamily:
          '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, Roboto, sans-serif',
      }}
    >
      <Backdrop theme={spec.theme} />
      {spec.audio_file ? <Audio src={staticFile(spec.audio_file)} /> : null}
      <TopProgressBar accent={spec.theme.accent} />
      <HeaderPill
        label="MECHANICS EXPLAINED"
        accent={spec.theme.accent}
        brand={`CH ${chapterIdx + 1}/${spec.beats.length}`}
      />

      {/* Presentation Title + Active Chapter Headline */}
      <div
        style={{
          position: "absolute",
          top: 196,
          left: 68,
          right: 68,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            fontSize: 54,
            fontWeight: 900,
            lineHeight: 1.06,
            letterSpacing: -1.2,
            color: spec.theme.text,
          }}
        >
          {spec.title}
        </div>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "8px 22px",
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.08)",
            border: `1.5px solid ${spec.theme.accent}`,
            color: spec.theme.accent,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: 1,
            textTransform: "uppercase",
          }}
        >
          <span>{activeBeat.label}</span>
          <span style={{ color: "rgba(255,255,255,0.35)" }}>·</span>
          <span style={{ color: "#FFFFFF" }}>{activeBeat.on_screen_text}</span>
        </div>
      </div>

      {/* Center Stage: Live Choreographed Mechanical Presentation */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingTop: 185,
          paddingBottom: 340,
        }}
      >
        {diagramType === "diff_pres" ? (
          <DiffPresentationDiagram
            accent={spec.theme.accent}
            chapterIdx={chapterIdx}
            chapterProgress={chapterProgress}
          />
        ) : diagramType === "brakes_pres" ? (
          <BrakesPresentationDiagram
            accent={spec.theme.accent}
            chapterIdx={chapterIdx}
            chapterProgress={chapterProgress}
          />
        ) : (
          <ClutchPresentationDiagram
            accent={spec.theme.accent}
            chapterIdx={chapterIdx}
            chapterProgress={chapterProgress}
          />
        )}
      </AbsoluteFill>

      {/* Part-to-Part Contribution Chain Strip */}
      {partsChain.length > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: 492,
            left: 56,
            right: 56,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "8px 10px",
          }}
        >
          {partsChain.map((part, i) => {
            const activeIdx = Math.min(
              partsChain.length - 1,
              Math.floor((chapterIdx / Math.max(1, spec.beats.length - 1)) * (partsChain.length - 1))
            );
            const lit = i <= activeIdx;
            return (
              <React.Fragment key={part}>
                <div
                  style={{
                    padding: "7px 14px",
                    borderRadius: 12,
                    fontSize: 17,
                    fontWeight: 800,
                    letterSpacing: 0.7,
                    backgroundColor: i === activeIdx ? spec.theme.accent : lit ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.05)",
                    color: i === activeIdx ? "#080B12" : lit ? "#F8FAFC" : "rgba(255,255,255,0.4)",
                  }}
                >
                  {part}
                </div>
                {i < partsChain.length - 1 && (
                  <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 18, fontWeight: 900 }}>→</span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Rolling word-highlighted captions synced per chapter */}
      {spec.beats.map((beat) => {
        const from = Math.round(beat.start_s * fps);
        const durationInFrames = Math.max(18, Math.round((beat.end_s - beat.start_s) * fps));
        return (
          <Sequence key={beat.id} from={from} durationInFrames={durationInFrames}>
            <KineticCaptionBar
              text={beat.voiceover}
              beatDurationFrames={durationInFrames}
              accent={spec.theme.accent}
              textColor={spec.theme.text}
            />
          </Sequence>
        );
      })}

      <FooterHandle handle={spec.theme.handle} />
    </AbsoluteFill>
  );
};
