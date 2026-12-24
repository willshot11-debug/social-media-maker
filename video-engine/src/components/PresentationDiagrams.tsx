import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export interface DiagramFrameProps {
  accent: string;
  chapterIdx: number; // 0..3
  chapterProgress: number; // 0..1 within current chapter
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

/**
 * Helper: animated vertical tick marks inside a spinning shaft/disc face
 * so rotation speed & lock/coast differences are unmistakably clear on mute.
 */
const SpinTicks: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  phase: number;
  color: string;
  spacing?: number;
}> = ({ x, y, w, h, phase, color, spacing = 22 }) => {
  const count = Math.ceil(h / spacing) + 2;
  const offset = ((phase % 1) + 1) % 1;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const ty = y + (i - 1 + offset) * spacing;
        if (ty < y + 4 || ty > y + h - 8) return null;
        return (
          <rect
            key={i}
            x={x + 6}
            y={ty}
            width={Math.max(6, w - 12)}
            height={6}
            rx={3}
            fill={color}
            opacity={0.78}
          />
        );
      })}
    </g>
  );
};

/**
 * 1. MANUAL CLUTCH — Council-Verified Presentation
 * - Torque (NOT HP)
 * - Clutch disc sandwiched between TWO spinning engine faces (Flywheel + Pressure Plate)
 * - Chapter 0: Engine drives Flywheel + bolted Pressure Plate together
 * - Chapter 1: Clutch disc pinched tight between both faces -> locked green power flow
 * - Chapter 2: Pedal -> throw-out bearing -> diaphragm spring releases Pressure Plate -> crisp air gap opens -> Gearbox coasts down
 * - Chapter 3: Pedal lifts -> brief controlled slip ("BITE POINT") with warm friction flash -> re-locks green!
 */
export const ClutchPresentationDiagram: React.FC<DiagramFrameProps> = ({
  accent,
  chapterIdx,
  chapterProgress,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // Smooth pedal press value: 0 = engaged (clamped), 1 = fully pressed (air gap open)
  let pedal = 0;
  if (chapterIdx === 2) {
    pedal = clamp01(interpolate(chapterProgress, [0.1, 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  } else if (chapterIdx === 3) {
    pedal = 1 - clamp01(interpolate(chapterProgress, [0.05, 0.72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  }

  // Smooth gap & speed split
  const gapPx = pedal * 28;
  const isBitePoint = chapterIdx === 3 && pedal > 0.15 && pedal < 0.78;
  const isLocked = pedal <= 0.15;

  const engineRpm = 2400;
  const gearRpm = isLocked
    ? engineRpm
    : Math.round(engineRpm * (1 - pedal * 0.88));

  const enginePhase = sec * 2.2;
  const gearPhase = sec * (2.2 * (gearRpm / engineRpm));

  // Color grammar: orange = constant engine torque, green = locked/engaged, steel = released, amber = bite point slip
  const plateColor = isLocked ? "#10B981" : isBitePoint ? "#F59E0B" : "#94A3B8";
  const discColor = isLocked ? "#10B981" : isBitePoint ? "#F59E0B" : "#64748B";
  const activeDim = (match: boolean) => (match ? 1 : 0.48);

  const flywheelX = 185;
  const discX = 278 + gapPx * 0.45;
  const pressureX = 342 + gapPx;
  const bearingX = 485 - pedal * 22;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <svg width={840} height={540} viewBox="0 0 840 540">
        {/* Highlight halo per chapter */}
        {chapterIdx === 0 && (
          <rect x={42} y={76} width={220} height={290} rx={26} fill="none" stroke="#FF6B2B" strokeWidth={4} strokeDasharray="10 8" opacity={0.85} />
        )}
        {chapterIdx === 1 && (
          <rect x={165} y={76} width={262} height={290} rx={26} fill="none" stroke="#10B981" strokeWidth={4} strokeDasharray="10 8" opacity={0.9} />
        )}
        {chapterIdx === 2 && (
          <rect x={260} y={76} width={330} height={290} rx={26} fill="none" stroke="#38BDF8" strokeWidth={4} strokeDasharray="10 8" opacity={0.9} />
        )}
        {chapterIdx === 3 && (
          <rect x={238} y={76} width={215} height={290} rx={26} fill="none" stroke="#F59E0B" strokeWidth={4} strokeDasharray="10 8" opacity={0.95} />
        )}

        {/* Engine crankshaft (left input) */}
        <g opacity={activeDim(true)}>
          <rect x={60} y={196} width={125} height={52} rx={10} fill="#1E293B" stroke="#FF6B2B" strokeWidth={3} />
          <SpinTicks x={60} y={196} w={125} h={52} phase={enginePhase} color="#FF6B2B" spacing={16} />
          <text x={122} y={178} textAnchor="middle" fill="#FDBA74" fontSize={18} fontWeight={800} letterSpacing={1}>
            ENGINE
          </text>
          <text x={122} y={276} textAnchor="middle" fill="#FF6B2B" fontSize={20} fontWeight={900}>
            300 lb-ft
          </text>
        </g>

        {/* Bolt housing bracket linking Flywheel + Pressure Plate (both driven by engine!) */}
        <path
          d={`M ${flywheelX + 26} 102 L ${pressureX + 36} 102 M ${flywheelX + 26} 342 L ${pressureX + 36} 342`}
          stroke="#FF6B2B"
          strokeWidth={5}
          strokeDasharray="10 6"
          opacity={0.7}
        />
        <text x={(flywheelX + pressureX) / 2 + 28} y={88} textAnchor="middle" fill="#FDBA74" fontSize={15} fontWeight={800} letterSpacing={1}>
          BOLTED TOGETHER · BOTH SPIN
        </text>

        {/* FLYWHEEL (Face 1 - always spinning) */}
        <rect x={flywheelX} y={108} width={52} height={228} rx={10} fill="#1E293B" stroke="#FF6B2B" strokeWidth={4} />
        <SpinTicks x={flywheelX} y={108} w={52} h={228} phase={enginePhase} color="#FF6B2B" spacing={24} />
        <text x={flywheelX + 26} y={372} textAnchor="middle" fill="#FDBA74" fontSize={17} fontWeight={800}>
          FLYWHEEL
        </text>

        {/* High-contrast Air Gap Indicator when released */}
        {gapPx > 6 && (
          <g>
            <rect
              x={flywheelX + 54}
              y={114}
              width={Math.max(8, discX - flywheelX - 58)}
              height={216}
              rx={6}
              fill="rgba(56,189,248,0.16)"
              stroke="#38BDF8"
              strokeWidth={2.5}
              strokeDasharray="6 6"
            />
            <rect
              x={discX + 34}
              y={114}
              width={Math.max(8, pressureX - discX - 38)}
              height={216}
              rx={6}
              fill="rgba(56,189,248,0.16)"
              stroke="#38BDF8"
              strokeWidth={2.5}
              strokeDasharray="6 6"
            />
          </g>
        )}

        {/* Bite point friction heat flash */}
        {isBitePoint && (
          <g>
            <rect x={discX - 8} y={118} width={50} height={208} rx={12} fill="#F59E0B" opacity={0.32} />
            <text x={discX + 17} y={56} textAnchor="middle" fill="#FCD34D" fontSize={22} fontWeight={900} letterSpacing={1.2}>
              BITE POINT · CONTROLLED SLIP
            </text>
          </g>
        )}

        {/* CLUTCH DISC (sandwiched center plate connected to gearbox shaft!) */}
        <rect x={discX} y={118} width={34} height={208} rx={8} fill="#0F172A" stroke={discColor} strokeWidth={5} />
        <SpinTicks x={discX} y={118} w={34} h={208} phase={gearPhase} color={discColor} spacing={22} />
        <text x={discX + 17} y={404} textAnchor="middle" fill={isLocked ? "#6EE7B7" : isBitePoint ? "#FCD34D" : "#CBD5E1"} fontSize={17} fontWeight={800}>
          CLUTCH DISC
        </text>

        {/* Gearbox Output Shaft (runs through center of pressure plate & throw-out bearing) */}
        <rect x={discX + 34} y={200} width={330} height={44} rx={10} fill="#1E293B" stroke={plateColor} strokeWidth={3} />
        <SpinTicks x={discX + 34} y={200} w={330} h={44} phase={gearPhase} color={plateColor} spacing={16} />
        <text x={706} y={178} textAnchor="middle" fill={isLocked ? "#6EE7B7" : "#94A3B8"} fontSize={18} fontWeight={800} letterSpacing={1}>
          GEARBOX
        </text>
        <text x={706} y={276} textAnchor="middle" fill={isLocked ? "#10B981" : "#94A3B8"} fontSize={20} fontWeight={900}>
          {gearRpm} RPM
        </text>

        {/* PRESSURE PLATE (Face 2 - bolted to flywheel, always engine-driven) */}
        <rect x={pressureX} y={112} width={44} height={220} rx={10} fill="#1E293B" stroke="#FF6B2B" strokeWidth={4} />
        <SpinTicks x={pressureX} y={112} w={44} h={220} phase={enginePhase} color="#FF6B2B" spacing={24} />
        <text x={pressureX + 22} y={372} textAnchor="middle" fill="#FDBA74" fontSize={16} fontWeight={800}>
          PRESSURE
        </text>
        <text x={pressureX + 22} y={391} textAnchor="middle" fill="#FDBA74" fontSize={16} fontWeight={800}>
          PLATE
        </text>

        {/* Diaphragm spring fingers flexing toward bearing */}
        <path
          d={`M ${pressureX + 44} 140 Q ${pressureX + 76} ${178 - pedal * 10} ${bearingX} 198`}
          fill="none"
          stroke={chapterIdx === 2 ? "#38BDF8" : "#CBD5E1"}
          strokeWidth={8}
          strokeLinecap="round"
        />
        <path
          d={`M ${pressureX + 44} 304 Q ${pressureX + 76} ${266 + pedal * 10} ${bearingX} 246`}
          fill="none"
          stroke={chapterIdx === 2 ? "#38BDF8" : "#CBD5E1"}
          strokeWidth={8}
          strokeLinecap="round"
        />

        {/* Throw-out bearing sleeve */}
        <rect x={bearingX} y={182} width={28} height={80} rx={8} fill="#38BDF8" opacity={0.92} />

        {/* Release fork + pedal lever underneath */}
        <g transform={`translate(${bearingX + 14}, 456)`}>
          <circle cx={0} cy={0} r={10} fill="#F8FAFC" />
          <line
            x1={0}
            y1={0}
            x2={-pedal * 24}
            y2={-205}
            stroke="#38BDF8"
            strokeWidth={12}
            strokeLinecap="round"
          />
          {/* Pedal pad */}
          <rect x={-165} y={-20 + pedal * 26} width={116} height={24} rx={10} fill={pedal > 0.2 ? "#38BDF8" : "#334155"} />
          <line x1={-55} y1={-8 + pedal * 26} x2={0} y2={0} stroke="#94A3B8" strokeWidth={8} strokeLinecap="round" />
          <text x={-106} y={42 + pedal * 10} textAnchor="middle" fill="#7DD3FC" fontSize={18} fontWeight={800}>
            {pedal > 0.2 ? "PEDAL PRESSED" : "PEDAL RELEASED"}
          </text>
        </g>

        {/* Status badge top right */}
        <rect
          x={576}
          y={24}
          width={230}
          height={46}
          rx={23}
          fill={isLocked ? "rgba(16,185,129,0.22)" : isBitePoint ? "rgba(245,158,11,0.24)" : "rgba(56,189,248,0.2)"}
          stroke={isLocked ? "#10B981" : isBitePoint ? "#F59E0B" : "#38BDF8"}
          strokeWidth={2}
        />
        <text
          x={691}
          y={54}
          textAnchor="middle"
          fill={isLocked ? "#6EE7B7" : isBitePoint ? "#FCD34D" : "#7DD3FC"}
          fontSize={20}
          fontWeight={900}
          letterSpacing={1}
        >
          {isLocked ? "LOCKED · 1:1" : isBitePoint ? "SLIPPING · BITE" : "DISCONNECTED"}
        </text>
      </svg>

      {/* Live dual-RPM telemetry comparison */}
      <div style={{ display: "flex", gap: 22, width: 780 }}>
        <div style={{ flex: 1, backgroundColor: "rgba(255,107,43,0.12)", border: "2px solid rgba(255,107,43,0.55)", borderRadius: 22, padding: "18px 24px" }}>
          <div style={{ color: "#FDBA74", fontSize: 17, fontWeight: 800, letterSpacing: 1.2 }}>ENGINE + FLYWHEEL</div>
          <div style={{ color: "#FFFFFF", fontSize: 40, fontWeight: 900, marginTop: 4 }}>{engineRpm} RPM</div>
        </div>
        <div
          style={{
            flex: 1,
            backgroundColor: isLocked ? "rgba(16,185,129,0.14)" : "rgba(148,163,184,0.12)",
            border: `2px solid ${isLocked ? "#10B981" : isBitePoint ? "#F59E0B" : "#64748B"}`,
            borderRadius: 22,
            padding: "18px 24px",
          }}
        >
          <div style={{ color: isLocked ? "#6EE7B7" : isBitePoint ? "#FCD34D" : "#CBD5E1", fontSize: 17, fontWeight: 800, letterSpacing: 1.2 }}>
            GEARBOX INPUT SHAFT
          </div>
          <div style={{ color: "#FFFFFF", fontSize: 40, fontWeight: 900, marginTop: 4 }}>{gearRpm} RPM</div>
        </div>
      </div>
    </div>
  );
};

/**
 * 2. OPEN DIFFERENTIAL — Council-Verified Presentation
 * - Unfolded 2D pinion-and-bar schematic (no fake-3D CAD clutter!)
 * - Straight road: spider gear LOCKED MOTIONLESS on its pin, orbiting with carrier (50 | 50 RPM)
 * - Left turn: spider gear ROTATES on its own pin, creating equal-and-opposite split: L: 40 | Carrier: 50 | R: 60 RPM
 * - Straighten out: re-locks smoothly back to 50 | 50
 */
export const DiffPresentationDiagram: React.FC<DiagramFrameProps> = ({
  accent,
  chapterIdx,
  chapterProgress,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // Turn intensity: 0 = straight, 1 = turning left (outside right faster)
  let turn = 0;
  if (chapterIdx === 1) {
    turn = clamp01(interpolate(chapterProgress, [0.15, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  } else if (chapterIdx === 2) {
    turn = 1;
  } else if (chapterIdx === 3) {
    turn = 1 - clamp01(interpolate(chapterProgress, [0.1, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  }

  const carrierRpm = 50;
  const delta = Math.round(turn * 10);
  const leftRpm = carrierRpm - delta; // inside wheel slows
  const rightRpm = carrierRpm + delta; // outside wheel speeds up

  const leftWheelDeg = sec * leftRpm * 2.4;
  const rightWheelDeg = sec * rightRpm * 2.4;
  // Spider pinion ONLY rotates on its pin when turn > 0!
  const spiderSpinDeg = turn > 0.02 ? sec * delta * 18 : 0;
  const roadScroll = (sec * 160) % 72;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <svg width={840} height={580} viewBox="0 0 840 580">
        {/* TIER 1: Top-down road & wheel arc path */}
        <g transform="translate(0, 0)">
          <rect x={60} y={18} width={720} height={192} rx={26} fill="#0F172A" stroke="rgba(255,255,255,0.14)" strokeWidth={3} />
          {/* Curved road path shifting straight <-> left turn */}
          <path
            d={`M ${420 - turn * 110} 28 Q ${420 - turn * 40} 118 420 202`}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={6}
            strokeDasharray="18 18"
            strokeDashoffset={roadScroll}
          />
          {/* Left arc highlight (shorter path) */}
          <path
            d={`M ${345 - turn * 110} 28 Q ${345 - turn * 40} 118 345 202`}
            fill="none"
            stroke={turn > 0.1 ? "#38BDF8" : "#10B981"}
            strokeWidth={turn > 0.1 ? 6 : 3}
            opacity={0.85}
          />
          {/* Right arc highlight (longer path) */}
          <path
            d={`M ${495 - turn * 110} 28 Q ${495 - turn * 40} 118 495 202`}
            fill="none"
            stroke={turn > 0.1 ? "#FF6B2B" : "#10B981"}
            strokeWidth={turn > 0.1 ? 6 : 3}
            opacity={0.85}
          />
          {/* Simplified car chassis */}
          <rect
            x={332}
            y={82}
            width={176}
            height={102}
            rx={22}
            fill="#1E293B"
            stroke={accent}
            strokeWidth={3}
            transform={`rotate(${-turn * 12}, 420, 133)`}
          />
          <text x={420} y={140} textAnchor="middle" fill="#F8FAFC" fontSize={19} fontWeight={900} transform={`rotate(${-turn * 12}, 420, 133)`}>
            {turn > 0.25 ? "LEFT TURN" : "STRAIGHT"}
          </text>
          <text x={180} y={88} textAnchor="middle" fill={turn > 0.1 ? "#7DD3FC" : "#6EE7B7"} fontSize={20} fontWeight={900}>
            {turn > 0.1 ? "SHORTER ARC" : "EQUAL PATH"}
          </text>
          <text x={180} y={126} textAnchor="middle" fill="#FFFFFF" fontSize={36} fontWeight={900}>
            {leftRpm} RPM
          </text>
          <text x={660} y={88} textAnchor="middle" fill={turn > 0.1 ? "#FDBA74" : "#6EE7B7"} fontSize={20} fontWeight={900}>
            {turn > 0.1 ? "LONGER ARC" : "EQUAL PATH"}
          </text>
          <text x={660} y={126} textAnchor="middle" fill="#FFFFFF" fontSize={36} fontWeight={900}>
            {rightRpm} RPM
          </text>
        </g>

        {/* TIER 2: Unfolded 2D Pinion-and-Carrier Schematic */}
        <rect x={60} y={242} width={720} height={316} rx={28} fill="#0F172A" stroke="rgba(255,255,255,0.14)" strokeWidth={3} />

        {/* Input driveshaft from bottom -> Carrier */}
        <rect x={392} y={472} width={56} height={74} rx={10} fill="#1E293B" stroke="#10B981" strokeWidth={4} />
        <text x={420} y={566} textAnchor="middle" fill="#6EE7B7" fontSize={18} fontWeight={800}>
          DRIVESHAFT INPUT · {carrierRpm} RPM
        </text>

        {/* Carrier frame box */}
        <rect
          x={290}
          y={282}
          width={260}
          height={190}
          rx={24}
          fill="rgba(16,185,129,0.08)"
          stroke="#10B981"
          strokeWidth={5}
        />
        <text x={420} y={272} textAnchor="middle" fill="#6EE7B7" fontSize={18} fontWeight={900} letterSpacing={1.4}>
          CARRIER (AVG ALWAYS = {carrierRpm} RPM)
        </text>

        {/* Left Axle Shaft */}
        <rect x={122} y={356} width={220} height={42} rx={10} fill="#1E293B" stroke={turn > 0.1 ? "#38BDF8" : "#10B981"} strokeWidth={4} />
        <SpinTicks x={122} y={356} w={220} h={42} phase={(leftWheelDeg / 360)} color={turn > 0.1 ? "#38BDF8" : "#10B981"} spacing={18} />

        {/* Right Axle Shaft */}
        <rect x={498} y={356} width={220} height={42} rx={10} fill="#1E293B" stroke={turn > 0.1 ? "#FF6B2B" : "#10B981"} strokeWidth={4} />
        <SpinTicks x={498} y={356} w={220} h={42} phase={(rightWheelDeg / 360)} color={turn > 0.1 ? "#FF6B2B" : "#10B981"} spacing={18} />

        {/* Left & Right Wheels */}
        <g transform={`translate(106, 377) rotate(${leftWheelDeg})`}>
          <circle cx={0} cy={0} r={54} fill="#1E293B" stroke={turn > 0.1 ? "#38BDF8" : "#10B981"} strokeWidth={8} />
          <line x1={-40} y1={0} x2={40} y2={0} stroke="#F8FAFC" strokeWidth={6} strokeLinecap="round" />
          <line x1={0} y1={-40} x2={0} y2={40} stroke="#F8FAFC" strokeWidth={6} strokeLinecap="round" />
        </g>
        <g transform={`translate(734, 377) rotate(${rightWheelDeg})`}>
          <circle cx={0} cy={0} r={54} fill="#1E293B" stroke={turn > 0.1 ? "#FF6B2B" : "#10B981"} strokeWidth={8} />
          <line x1={-40} y1={0} x2={40} y2={0} stroke="#F8FAFC" strokeWidth={6} strokeLinecap="round" />
          <line x1={0} y1={-40} x2={0} y2={40} stroke="#F8FAFC" strokeWidth={6} strokeLinecap="round" />
        </g>

        {/* Balance bar tilting to visualize equal-and-opposite ΔRPM */}
        <line
          x1={356}
          y1={377 + turn * 28}
          x2={484}
          y2={377 - turn * 28}
          stroke="#F8FAFC"
          strokeWidth={10}
          strokeLinecap="round"
        />

        {/* CENTER SPIDER GEAR (stationary on pin when straight; rotates when turning!) */}
        <g transform={`translate(420, 377) rotate(${spiderSpinDeg})`}>
          <circle cx={0} cy={0} r={52} fill="#1E293B" stroke={turn > 0.08 ? accent : "#94A3B8"} strokeWidth={7} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <rect key={a} x={-7} y={-62} width={14} height={18} rx={4} fill={turn > 0.08 ? accent : "#94A3B8"} transform={`rotate(${a})`} />
          ))}
          <circle cx={0} cy={0} r={14} fill="#F8FAFC" />
          {/* Bright orientation dot so spin state is unmistakable */}
          <circle cx={0} cy={-32} r={8} fill={turn > 0.08 ? "#FEF08A" : "#64748B"} />
        </g>

        <text x={420} y={456} textAnchor="middle" fill={turn > 0.08 ? "#FCD34D" : "#94A3B8"} fontSize={19} fontWeight={900} letterSpacing={1}>
          {turn > 0.08 ? "SPIDER GEAR SPINNING · SPLITTING RPM" : "SPIDER GEAR LOCKED ON PIN"}
        </text>
      </svg>

      {/* Equal-and-opposite formula bar */}
      <div style={{ display: "flex", gap: 16, width: 760, justifyContent: "space-between" }}>
        {[
          { label: "LEFT (INNER)", val: `${leftRpm}`, color: turn > 0.1 ? "#38BDF8" : "#10B981" },
          { label: "AVG / CARRIER", val: `${carrierRpm}`, color: "#10B981" },
          { label: "RIGHT (OUTER)", val: `${rightRpm}`, color: turn > 0.1 ? "#FF6B2B" : "#10B981" },
        ].map((box) => (
          <div
            key={box.label}
            style={{
              flex: 1,
              backgroundColor: "rgba(255,255,255,0.05)",
              border: `2px solid ${box.color}`,
              borderRadius: 20,
              padding: "14px 16px",
              textAlign: "center",
            }}
          >
            <div style={{ color: box.color, fontSize: 15, fontWeight: 800, letterSpacing: 1 }}>{box.label}</div>
            <div style={{ color: "#FFFFFF", fontSize: 34, fontWeight: 900 }}>{box.val} RPM</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * 3. CAST-IRON DISC BRAKES — Council-Verified Presentation
 * - Explicitly CAST-IRON rotor (NOT steel!)
 * - Clear Pascal's Law phrasing: small master piston builds pressure -> larger caliper piston multiplies force
 * - Localized THERMAL OVERLAY (hard stop), NOT pretending normal street stops glow cherry red
 * - Square-cut piston seal relaxes ~0.1 mm on release!
 */
export const BrakesPresentationDiagram: React.FC<DiagramFrameProps> = ({
  accent,
  chapterIdx,
  chapterProgress,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // Pedal & clamp state
  let clamp = 0;
  let thermal = 0;
  if (chapterIdx === 0) {
    clamp = clamp01(interpolate(chapterProgress, [0.25, 0.9], [0, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  } else if (chapterIdx === 1) {
    clamp = 0.55 + clamp01(chapterProgress) * 0.45;
    thermal = clamp01(chapterProgress * 0.4);
  } else if (chapterIdx === 2) {
    clamp = 1;
    thermal = 0.4 + clamp01(chapterProgress) * 0.6;
  } else {
    clamp = 1 - clamp01(interpolate(chapterProgress, [0.05, 0.65], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    thermal = 1 - clamp01(interpolate(chapterProgress, [0.1, 0.95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  }

  const rotorSpeed = 1 - clamp * 0.88;
  const rotorDeg = sec * (210 * rotorSpeed);
  const padOffset = (1 - clamp) * 18;
  const fluidDashOffset = -sec * (clamp > 0.08 ? 140 : 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <svg width={840} height={580} viewBox="0 0 840 580">
        {/* TOP: Pedal -> Small Master Cylinder (builds equal fluid pressure) */}
        <rect x={84} y={24} width={672} height={138} rx={24} fill="#0F172A" stroke={chapterIdx === 0 ? "#38BDF8" : "rgba(255,255,255,0.14)"} strokeWidth={3} />
        {/* Pedal pad */}
        <rect x={122} y={56 + clamp * 18} width={118} height={30} rx={10} fill={clamp > 0.1 ? "#38BDF8" : "#334155"} />
        <text x={181} y={136} textAnchor="middle" fill="#7DD3FC" fontSize={17} fontWeight={800}>
          PEDAL FORCE
        </text>
        {/* Pushrod into small master piston */}
        <line x1={240} y1={71 + clamp * 18} x2={342 + clamp * 34} y2={88} stroke="#E2E8F0" strokeWidth={12} strokeLinecap="round" />
        <rect x={342} y={66} width={186} height={44} rx={10} fill="#070B14" stroke="#38BDF8" strokeWidth={3} />
        <rect x={342 + clamp * 34} y={69} width={182 - clamp * 34} height={38} rx={8} fill="#38BDF8" opacity={0.45 + clamp * 0.45} />
        <rect x={342 + clamp * 34} y={64} width={18} height={48} rx={5} fill="#F8FAFC" />
        <text x={436} y={48} textAnchor="middle" fill="#7DD3FC" fontSize={16} fontWeight={800} letterSpacing={1}>
          SMALL MASTER PISTON · BUILDS PRESSURE
        </text>
        <text x={656} y={84} textAnchor="middle" fill="#FFFFFF" fontSize={26} fontWeight={900}>
          {Math.round(clamp * 1200)} PSI
        </text>
        <text x={656} y={114} textAnchor="middle" fill="#7DD3FC" fontSize={15} fontWeight={800}>
          EQUAL FLUID PRESSURE
        </text>

        {/* Thick cyan hydraulic tube down to caliper */}
        <path
          d="M 528 110 L 528 214 L 420 214 L 420 250"
          fill="none"
          stroke="rgba(56,189,248,0.28)"
          strokeWidth={28}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 528 110 L 528 214 L 420 214 L 420 250"
          fill="none"
          stroke="#38BDF8"
          strokeWidth={10}
          strokeDasharray="16 14"
          strokeDashoffset={fluidDashOffset}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* BOTTOM: Cast-Iron Rotor + Large Caliper Piston + Thermal Overlay */}
        <rect x={84} y={244} width={672} height={320} rx={28} fill="#0F172A" stroke="rgba(255,255,255,0.14)" strokeWidth={3} />

        {/* Cast-iron slotted rotor */}
        <g transform={`translate(280, 404) rotate(${rotorDeg})`}>
          <circle cx={0} cy={0} r={126} fill="#334155" stroke="#94A3B8" strokeWidth={8} />
          <circle cx={0} cy={0} r={54} fill="#0F172A" stroke="#64748B" strokeWidth={6} />
          {/* Curved vents/slots to make deceleration unmistakable */}
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <rect key={a} x={-5} y={-114} width={10} height={44} rx={5} fill="#0F172A" opacity={0.78} transform={`rotate(${a})`} />
          ))}
        </g>

        {/* Localized thermal-camera overlay arc at pad contact */}
        {thermal > 0.05 && (
          <path
            d="M 392 332 A 120 120 0 0 1 392 476"
            fill="none"
            stroke={thermal > 0.6 ? "#EF4444" : "#F59E0B"}
            strokeWidth={22}
            strokeLinecap="round"
            opacity={thermal * 0.9}
          />
        )}
        <text x={280} y={554} textAnchor="middle" fill="#CBD5E1" fontSize={18} fontWeight={800} letterSpacing={1}>
          CAST-IRON ROTOR
        </text>

        {/* Oversized Caliper Piston + Square-Cut Seal */}
        <rect x={448} y={328} width={220} height={152} rx={20} fill="#1E293B" stroke={chapterIdx === 1 ? "#38BDF8" : "#64748B"} strokeWidth={4} />
        {/* Cyan pressure chamber */}
        <rect x={456} y={346} width={150 - clamp * 24} height={116} rx={12} fill="#38BDF8" opacity={0.28 + clamp * 0.55} />
        {/* Big piston moving left to squeeze pad */}
        <rect x={426 - clamp * 18 + padOffset * 0.4} y={342} width={54} height={124} rx={10} fill="#E2E8F0" />
        {/* Square-cut rubber seal highlight (Chapter 3 focus) */}
        <rect x={464 - clamp * 14} y={336} width={14} height={16} rx={3} fill={chapterIdx === 3 ? "#10B981" : "#475569"} />
        <rect x={464 - clamp * 14} y={456} width={14} height={16} rx={3} fill={chapterIdx === 3 ? "#10B981" : "#475569"} />

        {/* Brake Pad */}
        <rect x={392 + padOffset} y={342} width={28} height={124} rx={6} fill={thermal > 0.35 ? "#F97316" : "#94A3B8"} />

        {/* Labels on right side */}
        <text x={568} y={316} textAnchor="middle" fill="#7DD3FC" fontSize={16} fontWeight={800} letterSpacing={1}>
          LARGE PISTON · MORE FORCE
        </text>
        <text x={568} y={400} textAnchor="middle" fill="#FFFFFF" fontSize={32} fontWeight={900}>
          {Math.round(clamp * 100)}%
        </text>
        <text x={568} y={428} textAnchor="middle" fill="#CBD5E1" fontSize={15} fontWeight={800}>
          CLAMP FORCE
        </text>
        <text x={568} y={506} textAnchor="middle" fill={chapterIdx === 3 ? "#6EE7B7" : thermal > 0.4 ? "#FCA5A5" : "#94A3B8"} fontSize={16} fontWeight={800}>
          {chapterIdx === 3
            ? "SQUARE-CUT SEAL RETRACTS ~0.1 mm"
            : thermal > 0.4
              ? "THERMAL OVERLAY · HARD STOP HEAT"
              : "PRESSURE × BIGGER AREA = FORCE"}
        </text>
      </svg>

      {/* Bottom telemetry readout */}
      <div style={{ display: "flex", gap: 18, width: 760 }}>
        <div style={{ flex: 1, backgroundColor: "rgba(56,189,248,0.12)", border: "2px solid #38BDF8", borderRadius: 20, padding: "14px 20px", textAlign: "center" }}>
          <div style={{ color: "#7DD3FC", fontSize: 15, fontWeight: 800, letterSpacing: 1 }}>ROTOR SPEED</div>
          <div style={{ color: "#FFFFFF", fontSize: 34, fontWeight: 900 }}>{Math.round(rotorSpeed * 60)} MPH</div>
        </div>
        <div
          style={{
            flex: 1,
            backgroundColor: thermal > 0.4 ? "rgba(239,68,68,0.16)" : "rgba(148,163,184,0.12)",
            border: `2px solid ${thermal > 0.4 ? "#EF4444" : "#64748B"}`,
            borderRadius: 20,
            padding: "14px 20px",
            textAlign: "center",
          }}
        >
          <div style={{ color: thermal > 0.4 ? "#FCA5A5" : "#CBD5E1", fontSize: 15, fontWeight: 800, letterSpacing: 1 }}>
            ROTOR TEMP (HARD STOP)
          </div>
          <div style={{ color: "#FFFFFF", fontSize: 34, fontWeight: 900 }}>
            {Math.round(140 + thermal * 580)}°F
          </div>
        </div>
      </div>
    </div>
  );
};
