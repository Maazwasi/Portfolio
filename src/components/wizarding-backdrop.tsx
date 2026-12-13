"use client";

interface StepPoint {
  x: number;
  y: number;
  rot: number;
  left: boolean;
  delay: number;
}

const TRAIL_STEPS: StepPoint[] = [
  // Trail 1: sweeping across bottom-left to center
  { x: 110, y: 740, rot: -22, left: true, delay: 0.0 },
  { x: 165, y: 705, rot: -20, left: false, delay: 0.45 },
  { x: 215, y: 660, rot: -24, left: true, delay: 0.9 },
  { x: 270, y: 635, rot: -18, left: false, delay: 1.35 },
  { x: 325, y: 595, rot: -15, left: true, delay: 1.8 },
  { x: 382, y: 575, rot: -12, left: false, delay: 2.25 },
  { x: 440, y: 545, rot: -10, left: true, delay: 2.7 },
  { x: 498, y: 530, rot: -8, left: false, delay: 3.15 },

  // Trail 2: curving down right side near manifest
  { x: 960, y: 120, rot: 145, left: true, delay: 0.6 },
  { x: 998, y: 170, rot: 152, left: false, delay: 1.05 },
  { x: 1020, y: 228, rot: 160, left: true, delay: 1.5 },
  { x: 1052, y: 282, rot: 168, left: false, delay: 1.95 },
  { x: 1068, y: 342, rot: 175, left: true, delay: 2.4 },
  { x: 1094, y: 398, rot: 180, left: false, delay: 2.85 },
];

function Footprint({ x, y, rot, left, delay }: StepPoint) {
  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rot}) scale(${left ? 1 : -1}, 1)`}
      className="marauder-step"
      style={{ animationDelay: `${delay}s` }}
    >
      {/* Boot sole */}
      <ellipse cx="0" cy="-7" rx="5.2" ry="8.5" fill="#111111" fillOpacity="0.34" />
      {/* Heel */}
      <rect x="-4.2" y="4" width="8.4" height="6.2" rx="2.5" fill="#111111" fillOpacity="0.34" />
    </g>
  );
}

function VintageLamp({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Warm Burnt Orange Lantern Halo */}
      <circle cx="0" cy="-165" r="46" fill="#D9541E" fillOpacity="0.14" className="lamp-halo" />
      <circle cx="0" cy="-165" r="24" fill="#D9541E" fillOpacity="0.22" className="lamp-halo" />
      {/* Iron Post */}
      <rect x="-3" y="-135" width="6" height="145" fill="#111111" fillOpacity="0.24" />
      <path d="M-12 10 L12 10 L8 -8 L-8 -8 Z" fill="#111111" fillOpacity="0.28" />
      {/* Crossbar & Decorative Scroll */}
      <rect x="-14" y="-140" width="28" height="4" fill="#111111" fillOpacity="0.28" />
      {/* Lantern Cage */}
      <path d="M-14 -146 L14 -146 L18 -178 L-18 -178 Z" fill="#F3EEE3" fillOpacity="0.55" stroke="#111111" strokeOpacity="0.35" strokeWidth="2.2" />
      {/* Inner Flame */}
      <ellipse cx="0" cy="-163" rx="6" ry="9" fill="#D9541E" fillOpacity="0.72" />
      {/* Lantern Cap */}
      <path d="M-21 -178 L21 -178 L0 -196 Z" fill="#111111" fillOpacity="0.34" />
      <circle cx="0" cy="-199" r="3" fill="#111111" fillOpacity="0.34" />
    </g>
  );
}

export function WizardingBackdrop() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        {/* Subtle Marauder's Map Compass & Dotted Parchment Paths */}
        <g opacity="0.55">
          <path
            d="M 90 755 Q 250 640 520 520"
            fill="none"
            stroke="#111111"
            strokeOpacity="0.18"
            strokeWidth="1.5"
            strokeDasharray="6 8"
          />
          <path
            d="M 945 105 Q 1030 245 1105 425"
            fill="none"
            stroke="#111111"
            strokeOpacity="0.18"
            strokeWidth="1.5"
            strokeDasharray="6 8"
          />
          {/* Corner Map Compass Rose */}
          <g transform="translate(1320, 710)" opacity="0.24">
            <circle cx="0" cy="0" r="56" fill="none" stroke="#111111" strokeWidth="1.4" strokeDasharray="4 4" />
            <circle cx="0" cy="0" r="38" fill="none" stroke="#D9541E" strokeWidth="1.2" />
            <path d="M0 -64 L6 -10 L64 0 L10 6 L0 64 L-6 10 L-64 0 L-10 -6 Z" fill="#111111" />
          </g>
        </g>

        {/* Walking Marauder's Map Footsteps */}
        {TRAIL_STEPS.map((step, i) => (
          <Footprint key={i} {...step} />
        ))}

        {/* Marauder's Map Scroll Nameplate Banner */}
        <g transform="translate(360, 622) rotate(-14)" opacity="0.55">
          <path
            d="M-78 -14 Q0 -22 78 -14 L72 14 Q0 6 -72 14 Z"
            fill="#F3EEE3"
            stroke="#111111"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill="#111111"
            fontSize="10.5"
            fontWeight="700"
            fontFamily="var(--font-serif), Georgia, serif"
            letterSpacing="1.6"
          >
            PLATFORM 9¾ · M. M. WASI
          </text>
        </g>

        {/* Harry's Round Glasses + Lightning Scar in Background */}
        <g transform="translate(760, 128)" className="levitate-specs" opacity="0.34">
          {/* Left & Right Round Frames */}
          <circle cx="-38" cy="0" r="28" fill="none" stroke="#111111" strokeWidth="4.2" />
          <circle cx="38" cy="0" r="28" fill="none" stroke="#111111" strokeWidth="4.2" />
          {/* Bridge & Temple Arms */}
          <path d="M-10 -2 Q0 -10 10 -2" fill="none" stroke="#111111" strokeWidth="3.8" />
          <path d="M-66 -4 L-94 -18" fill="none" stroke="#111111" strokeWidth="3" />
          <path d="M66 -4 L94 -18" fill="none" stroke="#111111" strokeWidth="3" />
          {/* Lightning Bolt Motif */}
          <path
            d="M4 -64 L-10 -38 L4 -38 L-8 -18"
            fill="none"
            stroke="#D9541E"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Levitating Wizard Hat */}
        <g transform="translate(1245, 168)" className="levitate-hat" opacity="0.38">
          {/* Soft levitation shadow */}
          <ellipse cx="0" cy="86" rx="46" ry="8" fill="#111111" fillOpacity="0.16" />
          {/* Brim */}
          <ellipse cx="0" cy="40" rx="68" ry="15" fill="#111111" />
          {/* Pointed Crown */}
          <path d="M-38 38 C-26 -8 -16 -34 14 -68 C6 -28 24 -4 38 38 Z" fill="#111111" />
          {/* Burnt Orange Hat Band */}
          <path d="M-33 24 Q0 32 33 24 L36 35 Q0 43 -36 35 Z" fill="#D9541E" />
        </g>

        {/* Old Victorian Station Lamps */}
        <VintageLamp x={74} y={790} scale={1.15} />
        <VintageLamp x={1370} y={790} scale={1.05} />
      </svg>
    </div>
  );
}
