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

export const ViralKinetic: React.FC<TemplateProps> = ({ spec }) => {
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
        label={spec.niche.replace(/-/g, " ")}
        accent={spec.theme.accent}
        brand={spec.brand_name || spec.theme.handle}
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

      <FooterHandle handle={spec.theme.handle} />
    </AbsoluteFill>
  );
};
