#!/usr/bin/env node
/**
 * Render pipeline: VideoSpec JSON -> TTS audio + SRT -> Remotion 9:16 MP4 -> Preview GIF -> QA JSON
 * Usage: node scripts/render.mjs <path-to-video-spec.json> [--skip-tts]
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_DIR = path.resolve(__dirname, "..");
const ROOT_DIR = path.resolve(ENGINE_DIR, "..");

const args = process.argv.slice(2);
const specPathArg = args.find((a) => !a.startsWith("--"));
const skipTts = args.includes("--skip-tts");

if (!specPathArg) {
  console.error("Usage: node scripts/render.mjs <spec.json> [--skip-tts]");
  process.exit(1);
}

const specPath = path.resolve(specPathArg);
const spec = JSON.parse(fs.readFileSync(specPath, "utf-8"));

const audioDir = path.join(ROOT_DIR, "data", "audio");
const renderDir = path.join(ROOT_DIR, "data", "renders");
const publicDir = path.join(ENGINE_DIR, "public");
fs.mkdirSync(audioDir, { recursive: true });
fs.mkdirSync(renderDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

let audioPath = "";
let srtPath = "";

if (!skipTts) {
  console.log(`[1/4] Generating voiceover + SRT for ${spec.id}...`);
  const ttsOut = execFileSync(
    "py",
    [path.join(ENGINE_DIR, "scripts", "tts.py"), specPath, "--out-dir", audioDir],
    { encoding: "utf-8" }
  ).trim();
  const ttsInfo = JSON.parse(ttsOut.split("\n").pop());
  audioPath = ttsInfo.audio_path;
  srtPath = ttsInfo.srt_path;

  // Copy audio into Remotion public/ so staticFile() resolves cleanly
  const publicAudioName = path.basename(audioPath);
  fs.copyFileSync(audioPath, path.join(publicDir, publicAudioName));
  spec.audio_file = publicAudioName;
  console.log(`      TTS provider: ${ttsInfo.provider} -> ${publicAudioName}`);
}

console.log(`[2/4] Bundling Remotion project...`);
const bundleLocation = await bundle({
  entryPoint: path.join(ENGINE_DIR, "src", "index.ts"),
  publicDir,
});

const compositionId = spec.template || "ViralKinetic";
const inputProps = { spec };

const composition = await selectComposition({
  serveUrl: bundleLocation,
  id: compositionId,
  inputProps,
});

const mp4Path = path.join(renderDir, `${spec.id}.mp4`);
const gifPath = path.join(renderDir, `${spec.id}-preview.gif`);
const assetJsonPath = path.join(renderDir, `${spec.id}-asset.json`);

console.log(`[3/4] Rendering ${compositionId} (${composition.durationInFrames} frames @ ${composition.fps}fps)...`);
await renderMedia({
  composition,
  serveUrl: bundleLocation,
  codec: "h264",
  outputLocation: mp4Path,
  inputProps,
});

// Locate Remotion's bundled ffmpeg/ffprobe via CLI fallback
function findRemotionBin(tool) {
  const pkgDir = path.join(ENGINE_DIR, "node_modules", "@remotion", "compositor-win32-x64-msvc");
  const candidate = path.join(pkgDir, `${tool}.exe`);
  if (fs.existsSync(candidate)) return candidate;
  return tool;
}

const ffmpegBin = findRemotionBin("ffmpeg");
const ffprobeBin = findRemotionBin("ffprobe");

// Generate lightweight 4s preview GIF for cold email previews
let finalGif = "";
try {
  execFileSync(
    ffmpegBin,
    [
      "-y",
      "-i",
      mp4Path,
      "-t",
      "4",
      "-r",
      "10",
      "-vf",
      "scale=320:-1:flags=lanczos",
      gifPath,
    ],
    { stdio: "ignore" }
  );
  if (fs.existsSync(gifPath)) finalGif = gifPath;
} catch {
  console.warn("      Skipping preview GIF (ffmpeg unavailable)");
}

console.log(`[4/4] Running automated QA gate...`);
execFileSync(
  "py",
  [
    path.join(ENGINE_DIR, "scripts", "qa-check.py"),
    "--spec",
    specPath,
    "--mp4",
    mp4Path,
    "--gif",
    finalGif,
    "--srt",
    srtPath,
    "--audio",
    audioPath,
    "--ffprobe",
    ffprobeBin,
    "--out",
    assetJsonPath,
  ],
  { stdio: "inherit" }
);

// Register rendered asset in SQLite
execFileSync(
  "py",
  [path.join(ROOT_DIR, "db", "state.py"), "upsert", "asset", assetJsonPath],
  { stdio: "inherit" }
);
console.log(`Done! Rendered -> ${mp4Path}`);
