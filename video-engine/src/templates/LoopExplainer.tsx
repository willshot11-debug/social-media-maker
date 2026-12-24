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
  FourStrokeDiagram,
  Inline4FiringDiagram,
  TurboLoopDiagram,
} from "../components/EngineDiagrams";
import {
  Backdrop,
  HeaderPill,
  KineticCaptionBar,
} from "../components/MotionPrimitives";
import type { TemplateProps } from "../types";

export const LoopExplainer: React.FC<TemplateProps> = ({ spec }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const diagramType = spec.diagram_type ?? "four_stroke";
  const selectedHook = spec.hooks[spec.selected_hook_index] ?? spec.title;
  const loopProgress = frame / Math.max(durationInFrames - 1, 1);
  const diagramZoom = 1 + (1 - Math.cos(loopProgress * Math.PI * 2)) * 0.11;
  const phaseAccents: Record<string, string> = {
    INTAKE: "#38BDF8",
    COMPRESS: "#60A5FA",
    POWER: "#FF6B2B",
    EXHAUST: "#94A3B8",
  };

  return (
    <AbsoluteFill
      style={{
        fontFamily:
          '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, Roboto, sans-serif',
      }}
    >
      <Backdrop theme={spec.theme} loop={spec.loop_seamless} />
      {spec.audio_file ? <Audio src={staticFile(spec.audio_file)} /> : null}
      <HeaderPill
        label="FOUR-STROKE CYCLE"
        accent={spec.theme.accent}
        brand={spec.theme.handle ?? `${spec.target_length_sec}s LOOP`}
      />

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
          {selectedHook}
        </div>
      </div>

      {/* Live animated mechanical diagram */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingTop: 150,
          paddingBottom: 290,
          transform: `translateY(-70px) scale(${diagramZoom})`,
          transformOrigin: "50% 50%",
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
        const beatAccent = phaseAccents[beat.label] ?? spec.theme.accent;
        return (
          <Sequence key={beat.id} from={from} durationInFrames={durationInFrames}>
            <KineticCaptionBar
              text={`${beat.label}: ${beat.on_screen_text}`}
              beatDurationFrames={durationInFrames}
              bottom={430}
              accent={beatAccent}
              textColor={spec.theme.text}
            />
          </Sequence>
        );
      })}

      <div
        style={{
          position: "absolute",
          bottom: 325,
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
        {spec.cta}
      </div>

    </AbsoluteFill>
  );
};
