import React from "react";
import { Composition, type CalculateMetadataFunction } from "remotion";
import { ListicleRank } from "./templates/ListicleRank";
import { LoopExplainer } from "./templates/LoopExplainer";
import { MechanicalPresentation } from "./templates/MechanicalPresentation";
import { SpecAdUpgrade } from "./templates/SpecAdUpgrade";
import { ViralKinetic } from "./templates/ViralKinetic";
import type { TemplateProps, VideoSpec } from "./types";

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

const defaultSpec: VideoSpec = {
  id: "spec_demo",
  mode: "organic",
  template: "ViralKinetic",
  framework_id: "fw_pas",
  niche: "dtc-ecommerce",
  title: "Why 90% of Ads Lose in 2 Seconds",
  target_length_sec: 16,
  hooks: [
    "Stop opening ads with your logo.",
    "Your first 2 seconds decide your ROAS.",
    "Here is why people scroll past your best offer.",
  ],
  selected_hook_index: 0,
  theme: {
    primary: "#111827",
    accent: "#FF5A36",
    background: "#0B0F19",
    surface: "#161E2E",
    text: "#F8FAFC",
    muted: "#CBD5E1",
    handle: "@creative.lab",
  },
  beats: [
    {
      id: "b1",
      start_s: 0,
      end_s: 4,
      label: "HOOK",
      on_screen_text: "Stop opening ads with your logo.",
      subtext: "Viewers decide to scroll in under 2 seconds.",
      voiceover: "Stop opening your ads with your logo. Viewers decide to scroll in under two seconds.",
      visual_kind: "hook_flash",
    },
    {
      id: "b2",
      start_s: 4,
      end_s: 10,
      label: "THE FIX",
      on_screen_text: "Open with tension or proof.",
      voiceover: "Instead, open immediately with a bold visual contrast, a specific problem, and readable captions.",
      visual_kind: "split_compare",
      compare_before: "Slow logo fade + no captions",
      compare_after: "Sharp problem hook + kinetic text",
    },
    {
      id: "b3",
      start_s: 10,
      end_s: 16,
      label: "CTA",
      on_screen_text: "Test 3 new hooks this week.",
      subtext: "Same product. Better first 3 seconds.",
      voiceover: "Keep your offer the same and test three new hooks this week.",
      visual_kind: "cta_card",
    },
  ],
  cta: "Follow for weekly ad breakdowns.",
  status: "draft",
};

const calcMetadata: CalculateMetadataFunction<TemplateProps> = ({ props }) => {
  const maxBeatEnd = props.spec.beats.reduce((max, b) => Math.max(max, b.end_s), 0);
  const seconds = Math.max(8, Math.ceil(maxBeatEnd || props.spec.target_length_sec || 20));
  return {
    durationInFrames: seconds * FPS,
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ViralKinetic"
        component={ViralKinetic}
        durationInFrames={480}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ spec: defaultSpec }}
        calculateMetadata={calcMetadata}
      />
      <Composition
        id="ListicleRank"
        component={ListicleRank}
        durationInFrames={480}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ spec: { ...defaultSpec, template: "ListicleRank" } }}
        calculateMetadata={calcMetadata}
      />
      <Composition
        id="SpecAdUpgrade"
        component={SpecAdUpgrade}
        durationInFrames={480}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          spec: { ...defaultSpec, mode: "spec_ad", template: "SpecAdUpgrade", brand_name: "Demo Brand" },
        }}
        calculateMetadata={calcMetadata}
      />
      <Composition
        id="LoopExplainer"
        component={LoopExplainer}
        durationInFrames={270}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          spec: {
            ...defaultSpec,
            template: "LoopExplainer",
            diagram_type: "four_stroke",
            loop_seamless: true,
            target_length_sec: 9,
          },
        }}
        calculateMetadata={calcMetadata}
      />
      <Composition
        id="MechanicalPresentation"
        component={MechanicalPresentation}
        durationInFrames={840}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          spec: {
            ...defaultSpec,
            template: "MechanicalPresentation",
            diagram_type: "clutch_pres",
            parts_chain: ["ENGINE", "FLYWHEEL", "CLUTCH DISC", "GEARBOX"],
            target_length_sec: 28,
          },
        }}
        calculateMetadata={calcMetadata}
      />
    </>
  );
};
