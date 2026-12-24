import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

/** Helper: exact slider-crank Y position relative to crank center */
function sliderCrank(theta: number, crankR: number, rodLen: number) {
  const pinX = Math.sin(theta) * crankR;
  const pinY = -Math.cos(theta) * crankR; // 0 = TDC (top)
  const dx = pinX;
  const dy = -Math.sqrt(Math.max(1, rodLen * rodLen - dx * dx));
  const wristY = pinY + dy;
  return { pinX, pinY, wristY };
}

/**
 * 1. FOUR-STROKE ENGINE (exact 2 crank revs = 4PI rad over the video = seamless loop)
 */
export const FourStrokeDiagram: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = (frame % durationInFrames) / durationInFrames; // 0 -> 1
  const theta = t * Math.PI * 4; // exactly 2 revolutions = seamless loop!
  const phase = (theta / Math.PI) % 4; // 0..1 Intake, 1..2 Compress, 2..3 Power, 3..4 Exhaust
  const strokeIdx = Math.floor(phase);
  const strokeLocal = phase - strokeIdx;

  const cx = 360;
  const cy = 540;
  const crankR = 76;
  const rodLen = 215;
  const pistonW = 210;
  const pistonH = 92;
  const cylTop = 148;
  const cylW = 232;

  const { pinX, pinY, wristY } = sliderCrank(theta, crankR, rodLen);
  const pistonTop = cy + wristY - 36;
  const chamberH = Math.max(16, pistonTop - cylTop);

  // Valve lift (smooth sine opening)
  const intakeOpen = strokeIdx === 0 ? Math.sin(strokeLocal * Math.PI) * 28 : 0;
  const exhaustOpen = strokeIdx === 3 ? Math.sin(strokeLocal * Math.PI) * 28 : 0;

  // Spark begins shortly before TDC, at the end of the compression stroke.
  const sparkIntensity =
    strokeIdx === 1 && strokeLocal >= 0.82
      ? Math.sin(((strokeLocal - 0.82) / 0.18) * Math.PI)
      : 0;

  // Chamber color per stroke
  let chamberFill = "rgba(56, 189, 248, 0.28)";
  let chamberGlow = "#38BDF8";
  if (strokeIdx === 0) {
    chamberFill = `rgba(56, 189, 248, ${0.18 + strokeLocal * 0.34})`;
    chamberGlow = "#38BDF8";
  } else if (strokeIdx === 1) {
    chamberFill = `rgba(96, 165, 250, ${0.35 + strokeLocal * 0.45})`;
    chamberGlow = "#60A5FA";
  } else if (strokeIdx === 2) {
    const fade = Math.max(0.2, 1 - strokeLocal * 0.72);
    chamberFill = `rgba(255, 107, 43, ${fade})`;
    chamberGlow = "#FF6B2B";
  } else {
    chamberFill = `rgba(148, 163, 184, ${0.48 - strokeLocal * 0.28})`;
    chamberGlow = "#94A3B8";
  }

  const strokes = [
    { key: "INTAKE", sub: "AIR IN", color: "#38BDF8" },
    { key: "COMPRESS", sub: "PRESSURE", color: "#60A5FA" },
    { key: "POWER", sub: "COMBUST", color: "#FF6B2B" },
    { key: "EXHAUST", sub: "GAS OUT", color: "#94A3B8" },
  ];

  // Animated flow particles in intake / exhaust ports
  const intakeParticles = [0, 1, 2].map((i) => ((strokeLocal * 1.4 + i * 0.33) % 1));
  const exhaustParticles = [0, 1, 2].map((i) => ((strokeLocal * 1.4 + i * 0.33) % 1));

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <svg width={720} height={700} viewBox="0 0 720 700">
        <defs>
          <radialGradient id="fireGlow" cx="50%" cy="20%" r="80%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity={sparkIntensity * 0.95} />
            <stop offset="45%" stopColor="#FF6B2B" stopOpacity={0.75} />
            <stop offset="100%" stopColor="#FF6B2B" stopOpacity={0.15} />
          </radialGradient>
        </defs>

        {/* Outer engine block casing */}
        <rect
          x={cx - 156}
          y={110}
          width={312}
          height={330}
          rx={24}
          fill="#111827"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={4}
        />

        {/* Crankcase circle */}
        <circle
          cx={cx}
          cy={cy}
          r={136}
          fill="#0F172A"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={5}
        />

        {/* Intake port (left) */}
        <path
          d={`M ${cx - 250} 82 L ${cx - 60} 82 L ${cx - 60} 148`}
          fill="none"
          stroke={strokeIdx === 0 ? "#38BDF8" : "rgba(255,255,255,0.18)"}
          strokeWidth={40}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={strokeIdx === 0 ? 0.55 : 0.32}
        />
        {strokeIdx === 0 &&
          intakeParticles.map((p, i) => (
            <circle
              key={`in-${i}`}
              cx={cx - 230 + p * 170}
              cy={82 + Math.max(0, p - 0.65) * 180}
              r={8}
              fill="#7DD3FC"
              opacity={1 - p * 0.4}
            />
          ))}

        {/* Exhaust port (right) */}
        <path
          d={`M ${cx + 60} 148 L ${cx + 60} 82 L ${cx + 250} 82`}
          fill="none"
          stroke={strokeIdx === 3 ? "#94A3B8" : "rgba(255,255,255,0.18)"}
          strokeWidth={40}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={strokeIdx === 3 ? 0.55 : 0.32}
        />
        {strokeIdx === 3 &&
          exhaustParticles.map((p, i) => (
            <circle
              key={`ex-${i}`}
              cx={cx + 60 + Math.max(0, p - 0.25) * 235}
              cy={142 - Math.min(1, p * 3) * 60}
              r={9 + p * 4}
              fill="#CBD5E1"
              opacity={0.85 - p * 0.55}
            />
          ))}

        {/* Cylinder interior background */}
        <rect
          x={cx - cylW / 2}
          y={cylTop}
          width={cylW}
          height={292}
          rx={8}
          fill="#070B14"
        />

        {/* Combustion / gas chamber */}
        <rect
          x={cx - cylW / 2 + 4}
          y={cylTop}
          width={cylW - 8}
          height={chamberH}
          rx={6}
          fill={strokeIdx === 2 ? "url(#fireGlow)" : chamberFill}
        />

        {/* Spark plug center */}
        <rect x={cx - 10} y={56} width={20} height={82} rx={6} fill="#CBD5E1" />
        <rect x={cx - 16} y={76} width={32} height={18} rx={4} fill={accent} />
        <line x1={cx} y1={138} x2={cx} y2={156} stroke="#E2E8F0" strokeWidth={5} />
        {sparkIntensity > 0 && (
          <g opacity={sparkIntensity}>
            <circle cx={cx} cy={162} r={26 + sparkIntensity * 18} fill="#FEF08A" opacity={0.85} />
            <circle cx={cx} cy={162} r={54} fill="#FF6B2B" opacity={0.45} />
            <path
              d={`M ${cx} 148 L ${cx - 12} 170 L ${cx + 4} 170 L ${cx - 8} 198`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={6}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Intake valve (left) */}
        <g transform={`translate(0, ${intakeOpen})`}>
          <rect x={cx - 64} y={88} width={8} height={60} rx={3} fill="#E2E8F0" />
          <path
            d={`M ${cx - 86} 152 L ${cx - 34} 152 L ${cx - 46} 143 L ${cx - 74} 143 Z`}
            fill="#38BDF8"
          />
        </g>

        {/* Exhaust valve (right) */}
        <g transform={`translate(0, ${exhaustOpen})`}>
          <rect x={cx + 56} y={88} width={8} height={60} rx={3} fill="#E2E8F0" />
          <path
            d={`M ${cx + 34} 152 L ${cx + 86} 152 L ${cx + 74} 143 L ${cx + 46} 143 Z`}
            fill="#94A3B8"
          />
        </g>

        {/* Connecting rod */}
        <line
          x1={cx}
          y1={cy + wristY}
          x2={cx + pinX}
          y2={cy + pinY}
          stroke="#CBD5E1"
          strokeWidth={24}
          strokeLinecap="round"
        />
        <line
          x1={cx}
          y1={cy + wristY}
          x2={cx + pinX}
          y2={cy + pinY}
          stroke="#475569"
          strokeWidth={10}
          strokeLinecap="round"
        />

        {/* Piston head */}
        <rect
          x={cx - pistonW / 2}
          y={pistonTop}
          width={pistonW}
          height={pistonH}
          rx={14}
          fill="#E2E8F0"
          stroke="#94A3B8"
          strokeWidth={4}
        />
        {/* Piston compression rings */}
        <rect x={cx - pistonW / 2 + 6} y={pistonTop + 14} width={pistonW - 12} height={7} rx={3} fill="#334155" />
        <rect x={cx - pistonW / 2 + 6} y={pistonTop + 28} width={pistonW - 12} height={7} rx={3} fill="#334155" />
        {/* Wrist pin */}
        <circle cx={cx} cy={cy + wristY} r={16} fill="#1E293B" stroke="#F8FAFC" strokeWidth={4} />

        {/* Crankshaft counterweight + arm */}
        <circle cx={cx} cy={cy} r={88} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={3} strokeDasharray="8 8" />
        <line
          x1={cx}
          y1={cy}
          x2={cx + pinX}
          y2={cy + pinY}
          stroke={chamberGlow}
          strokeWidth={32}
          strokeLinecap="round"
          opacity={0.92}
        />
        <circle cx={cx} cy={cy} r={24} fill="#1E293B" stroke="#F8FAFC" strokeWidth={5} />
        <circle cx={cx + pinX} cy={cy + pinY} r={15} fill="#F8FAFC" stroke="#0F172A" strokeWidth={4} />

        {/* Port labels */}
        <text x={cx - 210} y={48} fill="#7DD3FC" fontSize={22} fontWeight={800} letterSpacing={1.5}>
          AIR
        </text>
        <text x={cx + 120} y={48} fill="#94A3B8" fontSize={22} fontWeight={800} letterSpacing={1.5}>
          EXHAUST
        </text>
      </svg>

      {/* 4-stroke synchronized pill bar */}
      <div style={{ display: "flex", gap: 14, width: 780, justifyContent: "space-between" }}>
        {strokes.map((s, i) => {
          const active = i === strokeIdx;
          return (
            <div
              key={s.key}
              style={{
                flex: 1,
                borderRadius: 20,
                padding: "16px 10px",
                textAlign: "center",
                backgroundColor: active ? s.color : "rgba(255,255,255,0.06)",
                color: active ? "#080B12" : "rgba(255,255,255,0.5)",
                border: active ? `2px solid ${s.color}` : "2px solid rgba(255,255,255,0.08)",
                transform: active ? "scale(1.06)" : "scale(1)",
                boxShadow: active ? `0 0 28px ${s.color}66` : "none",
              }}
            >
              <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: 1 }}>{s.sub}</div>
              <div style={{ fontSize: 18, fontWeight: 700, opacity: 0.85, marginTop: 2 }}>{s.key}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * 2. TURBOCHARGER LOOP (exhaust spins turbine -> shaft -> compressor packs denser air)
 */
export const TurboLoopDiagram: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = (frame % durationInFrames) / durationInFrames;
  const spinDeg = t * 360 * 6; // exactly 6 full rotations = seamless loop!
  const boostLevel = 0.25 + 0.75 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2));

  const renderBlades = (cx: number, cy: number, color: string) => (
    <g transform={`translate(${cx}, ${cy}) rotate(${spinDeg})`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => (
        <path
          key={ang}
          d="M 0 -10 Q 34 -42 18 -86 Q 4 -48 0 -10"
          fill={color}
          opacity={0.92}
          transform={`rotate(${ang})`}
        />
      ))}
      <circle cx={0} cy={0} r={22} fill="#1E293B" stroke="#F8FAFC" strokeWidth={4} />
    </g>
  );

  const hotDots = [0, 1, 2, 3].map((i) => (t * 2 + i * 0.25) % 1);
  const coldDots = [0, 1, 2, 3].map((i) => (t * 2 + i * 0.25) % 1);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <svg width={760} height={600} viewBox="0 0 760 600">
        {/* Hot Exhaust Snail Housing (left) */}
        <circle cx={200} cy={270} r={126} fill="rgba(255,107,43,0.14)" stroke="#FF6B2B" strokeWidth={8} />
        <path d="M 40 270 L 76 270" stroke="#FF6B2B" strokeWidth={34} strokeLinecap="round" opacity={0.45} />
        <path d="M 200 398 L 200 500" stroke="#94A3B8" strokeWidth={28} strokeLinecap="round" opacity={0.4} />

        {/* Cold Compressor Snail Housing (right) */}
        <circle cx={560} cy={270} r={126} fill="rgba(56,189,248,0.14)" stroke="#38BDF8" strokeWidth={8} />
        <path d="M 684 270 L 720 270" stroke="#38BDF8" strokeWidth={34} strokeLinecap="round" opacity={0.45} />
        <path d="M 560 144 L 560 72 L 220 72" stroke="#38BDF8" strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.5} />

        {/* Center connecting shaft */}
        <rect x={222} y={244} width={316} height={52} rx={18} fill="#1E293B" stroke="rgba(255,255,255,0.22)" strokeWidth={4} />
        <rect x={200} y={260} width={360} height={20} rx={10} fill="#E2E8F0" />
        {/* Spinning sheen marks on shaft */}
        {[0, 1, 2, 3].map((i) => {
          const offset = ((t * 6 + i * 0.25) % 1) * 44;
          return <rect key={i} x={270 + i * 62} y={258 + (offset % 14)} width={16} height={6} rx={3} fill={accent} />;
        })}

        {/* Rotating wheels */}
        {renderBlades(200, 270, "#FF6B2B")}
        {renderBlades(560, 270, "#38BDF8")}

        {/* Hot particles entering left */}
        {hotDots.map((p, i) => (
          <circle key={`h-${i}`} cx={24 + p * 120} cy={270} r={10} fill="#FDBA74" opacity={1 - p * 0.3} />
        ))}
        {/* Cold compressed boost particles moving top pipe back to engine */}
        {coldDots.map((p, i) => {
          const x = p < 0.25 ? 560 : 560 - ((p - 0.25) / 0.75) * 350;
          const y = p < 0.25 ? 140 - (p / 0.25) * 68 : 72;
          return <circle key={`c-${i}`} cx={x} cy={y} r={9 + boostLevel * 4} fill="#7DD3FC" />;
        })}

        {/* Labels */}
        <text x={200} y={445} textAnchor="middle" fill="#FDBA74" fontSize={26} fontWeight={900} letterSpacing={1.5}>
          TURBINE
        </text>
        <text x={200} y={478} textAnchor="middle" fill="#94A3B8" fontSize={20} fontWeight={700}>
          Hot Exhaust Spin
        </text>
        <text x={560} y={445} textAnchor="middle" fill="#7DD3FC" fontSize={26} fontWeight={900} letterSpacing={1.5}>
          COMPRESSOR
        </text>
        <text x={560} y={478} textAnchor="middle" fill="#94A3B8" fontSize={20} fontWeight={700}>
          Packs Dense Air
        </text>
        <text x={390} y={44} textAnchor="middle" fill="#7DD3FC" fontSize={24} fontWeight={900} letterSpacing={2}>
          MORE AIR = MORE POWER
        </text>
      </svg>

      {/* Boost pressure meter */}
      <div style={{ width: 680 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: "#7DD3FC", letterSpacing: 1.5 }}>BOOST PRESSURE</span>
          <span style={{ fontSize: 26, fontWeight: 900, color: "#FFFFFF" }}>
            +{(boostLevel * 18).toFixed(1)} PSI
          </span>
        </div>
        <div style={{ height: 22, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
          <div
            style={{
              width: `${boostLevel * 100}%`,
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(90deg, #38BDF8, #FF6B2B)",
              boxShadow: "0 0 24px #38BDF888",
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * 3. INLINE-4 FIRING ORDER (1 -> 3 -> 4 -> 2, seamless 2-revolution cycle)
 */
export const Inline4FiringDiagram: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = (frame % durationInFrames) / durationInFrames;
  const baseTheta = t * Math.PI * 4;

  // Phase offsets so firing (stroke 2 TDC) occurs in order: Cyl 1 -> 3 -> 4 -> 2
  const cylinders = [
    { num: 1, crankOffset: 0, firePhase: 0 },
    { num: 2, crankOffset: Math.PI, firePhase: 3 },
    { num: 3, crankOffset: Math.PI, firePhase: 1 },
    { num: 4, crankOffset: 0, firePhase: 2 },
  ];

  const activeFireSlot = Math.floor((t * 4) % 4);
  const slotLocal = (t * 4) % 1;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <svg width={780} height={580} viewBox="0 0 780 580">
        {/* Shared block */}
        <rect x={44} y={96} width={692} height={390} rx={28} fill="#111827" stroke="rgba(255,255,255,0.16)" strokeWidth={4} />
        {/* Shared crank shaft line */}
        <line x1={70} y1={420} x2={710} y2={420} stroke="#475569" strokeWidth={18} strokeLinecap="round" />

        {cylinders.map((c, idx) => {
          const cx = 140 + idx * 166;
          const cy = 420;
          const theta = baseTheta + c.crankOffset;
          const { pinX, pinY, wristY } = sliderCrank(theta, 46, 152);
          const pistonTop = cy + wristY - 24;
          const isFiring = c.firePhase === activeFireSlot;
          const flash = isFiring ? Math.max(0, 1 - slotLocal * 1.4) : 0;

          return (
            <g key={c.num}>
              {/* Cylinder bore */}
              <rect x={cx - 56} y={132} width={112} height={240} rx={10} fill="#070B14" />
              {/* Combustion flash */}
              <rect
                x={cx - 52}
                y={132}
                width={104}
                height={Math.max(18, pistonTop - 132)}
                rx={8}
                fill={isFiring ? accent : "rgba(56,189,248,0.18)"}
                opacity={isFiring ? 0.35 + flash * 0.65 : 0.45}
              />
              {/* Spark flash */}
              {flash > 0.25 && (
                <circle cx={cx} cy={146} r={24 * flash + 8} fill="#FEF08A" opacity={flash} />
              )}
              {/* Rod */}
              <line x1={cx} y1={cy + wristY} x2={cx + pinX} y2={cy + pinY} stroke="#CBD5E1" strokeWidth={14} strokeLinecap="round" />
              {/* Piston */}
              <rect x={cx - 48} y={pistonTop} width={96} height={58} rx={10} fill={isFiring ? "#FDE68A" : "#E2E8F0"} />
              {/* Crank throw */}
              <line x1={cx} y1={cy} x2={cx + pinX} y2={cy + pinY} stroke={isFiring ? accent : "#94A3B8"} strokeWidth={18} strokeLinecap="round" />
              <circle cx={cx} cy={cy} r={14} fill="#1E293B" stroke="#F8FAFC" strokeWidth={3} />
              {/* Cylinder header number */}
              <text x={cx} y={66} textAnchor="middle" fill={isFiring ? accent : "#94A3B8"} fontSize={38} fontWeight={900}>
                {c.num}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Firing order pills */}
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        {[1, 3, 4, 2].map((cylNum, orderIdx) => {
          const active = orderIdx === activeFireSlot;
          return (
            <React.Fragment key={cylNum}>
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 24,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 44,
                  fontWeight: 900,
                  backgroundColor: active ? accent : "rgba(255,255,255,0.07)",
                  color: active ? "#080B12" : "rgba(255,255,255,0.5)",
                  transform: active ? "scale(1.12)" : "scale(1)",
                  boxShadow: active ? `0 0 32px ${accent}88` : "none",
                }}
              >
                {cylNum}
              </div>
              {orderIdx < 3 && (
                <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 32, fontWeight: 900 }}>→</span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
