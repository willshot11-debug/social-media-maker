export type VisualKind =
  | "hook_flash"
  | "stat_card"
  | "split_compare"
  | "bullet_card"
  | "quote_card"
  | "cta_card"
  | "image_zoom";

export interface VideoTheme {
  primary: string;
  accent: string;
  background: string;
  surface?: string;
  text: string;
  muted?: string;
  handle?: string;
}

export interface VideoBeat {
  id: string;
  start_s: number;
  end_s: number;
  label: string;
  on_screen_text: string;
  subtext?: string;
  voiceover: string;
  visual_kind: VisualKind;
  visual_prompt_or_asset?: string;
  metric?: string;
  compare_before?: string;
  compare_after?: string;
  sfx?: "none" | "whoosh" | "pop" | "ding" | "riser" | "hit";
}

export interface VideoSpec {
  id: string;
  mode: "organic" | "spec_ad";
  source_ref_id?: string;
  template: "ViralKinetic" | "ListicleRank" | "SpecAdUpgrade" | "LoopExplainer" | "MechanicalPresentation";
  framework_id: string;
  niche: string;
  title: string;
  brand_name?: string;
  target_length_sec: number;
  aspect_ratio?: "9:16";
  voice?: string;
  hooks: string[];
  selected_hook_index: number;
  theme: VideoTheme;
  beats: VideoBeat[];
  cta: string;
  social_caption?: string;
  hashtags?: string[];
  compliance_notes?: string;
  diagram_type?: "four_stroke" | "turbocharger" | "inline4_firing" | "clutch_pres" | "diff_pres" | "brakes_pres";
  parts_chain?: string[];
  loop_seamless?: boolean;
  status: string;
  audio_file?: string;
}

export type TemplateProps = {
  spec: VideoSpec;
};
