import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import {
  FourStrokeDiagram,
  Inline4FiringDiagram,
  TurboLoopDiagram,
} from "../components/EngineDiagrams";
import {
  Backdrop,
  FooterHandle,
  HeaderPill,
  KineticCaptionBar,
  TopProgressBar,
} from "../components/MotionPrimitives";
import type { TemplateProps } from "../types";

export const LoopExplainer: React.FC<TemplateProps> = ({ spec }) => {
  const { fps } = useVideoConfig();
  const diagramType = spec.diagram_type ?? "four_stroke";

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
        label="HOW IT WORKS"
        accent={spec.theme.accent}
        brand={`${spec.target_length_sec}s LOOP`}
      />

      {/* Crisp top title synchronized across the entire seamless loop */}
      <div
        style={{
          position: "absolute",
          top: 200,
          left: 72,
          right: 72,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.06,
            letterSpacing: -1.5,
            color: spec.theme.text,
            textShadow: "0 10px 30px rgba(0,0,0,0.45)",
          }}
        >
          {spec.title}
        </div>
      </div>

      {/* Live animated mechanical diagram */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingTop: 150,
          paddingBottom: 290,
        }}
      >
        {diagramType === "turbocharger" ? (
          <TurboLoopDiagram accent={spec.theme.accent} />
        ) : diagramType === "inline4_firing" ? (
          <Inline4FiringDiagram accent={spec.theme.accent} />
        ) : (
          <FourStrokeDiagram accent={spec.theme.accent} />
        )}
      </AbsoluteFill>

      {/* Beat-synced rolling kinetic captions */}
      {spec.beats.map((beat) => {
        const from = Math.round(beat.start_s * fps);
        const durationInFrames = Math.max(12, Math.round((beat.end_s - beat.start_s) * fps));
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

      {/* Subtle loop badge */}
      <div
        style={{
          position: "absolute",
          bottom: 225,
          left: 72,
          right: 72,
          textAlign: "center",
          color: spec.theme.accent,
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: 1.8,
          textTransform: "uppercase",
        }}
      >
        ↻ SEAMLESS LOOP
      </div>

      <FooterHandle handle={spec.theme.handle} />
    </AbsoluteFill>
  );
};
