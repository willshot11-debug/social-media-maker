import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import {
  Backdrop,
  BeatCard,
  FooterHandle,
  HeaderPill,
  KineticCaptionBar,
  TopProgressBar,
} from "../components/MotionPrimitives";
import type { TemplateProps } from "../types";

export const SpecAdUpgrade: React.FC<TemplateProps> = ({ spec }) => {
  const { fps } = useVideoConfig();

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
        label="SPEC AD REBUILD"
        accent={spec.theme.accent}
        brand={spec.brand_name ? `FOR ${spec.brand_name.toUpperCase()}` : "CONCEPT"}
      />

      {spec.beats.map((beat, idx) => {
        const from = Math.round(beat.start_s * fps);
        const durationInFrames = Math.max(15, Math.round((beat.end_s - beat.start_s) * fps));
        return (
          <Sequence key={beat.id} from={from} durationInFrames={durationInFrames}>
            <BeatCard
              beat={beat}
              theme={spec.theme}
              index={idx}
              total={spec.beats.length}
              durationFrames={durationInFrames}
            />
            <KineticCaptionBar
              text={beat.voiceover}
              beatDurationFrames={durationInFrames}
              accent={spec.theme.accent}
              textColor={spec.theme.text}
            />
          </Sequence>
        );
      })}

      {/* Watermark tag clearly labeling spec concept */}
      <div
        style={{
          position: "absolute",
          bottom: 108,
          left: 72,
          right: 72,
          textAlign: "center",
          color: "rgba(255,255,255,0.45)",
          fontSize: 21,
          fontWeight: 600,
          letterSpacing: 1.1,
          textTransform: "uppercase",
        }}
      >
        Custom concept preview · Permission-free format analysis
      </div>

      <FooterHandle handle={spec.theme.handle} />
    </AbsoluteFill>
  );
};
