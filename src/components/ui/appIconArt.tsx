/**
 * Full-tile artwork for the app's icons, drawn on a 100×100 canvas in the
 * style of Apple's own icons: rich gradients, a light source from above,
 * soft contact shadows and crisp highlights. The tile's squircle mask, rim
 * and gloss come from AppIcon.module.css.
 *
 * All gradients and filters live once in <AppIconDefs />, rendered at the top
 * of <body>. Keeping them out of the icons matters: a url(#id) resolves to the
 * first element with that id, and if that copy sits in a hidden part of the
 * page (like the top bar's links on phones) every icon using it goes blank.
 */

type ArtProps = { size: number };

function Svg({ size, children }: ArtProps & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ display: "block" }}>
      {children}
    </svg>
  );
}

/** White tile background, as on Home, Reminders and Notes. */
function LightTile() {
  return <rect width="100" height="100" fill="url(#icon-light-tile)" />;
}

/** Cedrus Udvar: Apple Home-style house, an orange-to-yellow roof and walls on white. */
export function HomeArt({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <LightTile />
      {/* House: rounded roof peak, rounded eaves and base. */}
      <path
        filter="url(#home-shadow)"
        fill="url(#home-house)"
        d="M46.2 17.6a6 6 0 0 1 7.6 0l30 24.6a4.2 4.2 0 0 1-2.7 7.5H78V76a7 7 0 0 1-7 7H29a7 7 0 0 1-7-7V49.7h-3.1a4.2 4.2 0 0 1-2.7-7.5l30-24.6Z"
      />
      {/* Light catching the roof. */}
      <path
        fill="url(#home-shine)"
        d="M47.4 20.6a4.2 4.2 0 0 1 5.2 0l26.4 21.7H21l26.4-21.7Z"
        opacity="0.7"
      />
    </Svg>
  );
}

/** Pool: sky-blue tile, layered water and a chrome ladder. */
export function PoolArt({ size }: ArtProps) {
  const wave = (y: number) =>
    `M-5 ${y} C 8 ${y - 6}, 18 ${y - 6}, 30 ${y} S 52 ${y + 6}, 65 ${y} S 88 ${y - 6}, 105 ${y} V 105 H -5 Z`;
  return (
    <Svg size={size}>
      <rect width="100" height="100" fill="url(#pool-sky)" />
      {/* Ladder rails curve over the edge and down into the water. */}
      <g fill="none" stroke="url(#pool-chrome)" strokeWidth="5.5" strokeLinecap="round">
        <path d="M33 72V30a9 9 0 0 1 18 0" />
        <path d="M55 72V30a9 9 0 0 1 18 0" />
      </g>
      <g stroke="#e8eef5" strokeWidth="4" strokeLinecap="round">
        <path d="M35.5 44h17M35.5 56h17" />
      </g>
      <path d={wave(62)} fill="url(#pool-w1)" opacity="0.92" />
      <path d={wave(72)} fill="url(#pool-w2)" opacity="0.95" />
      <path d={wave(83)} fill="url(#pool-w3)" />
      {/* Crests. */}
      <g fill="none" stroke="#fff" strokeLinecap="round" strokeOpacity="0.85" strokeWidth="2.6">
        <path d="M-5 62 C 8 56, 18 56, 30 62 S 52 68, 65 62 S 88 56, 105 62" />
      </g>
      <g fill="none" stroke="#fff" strokeLinecap="round" strokeOpacity="0.45" strokeWidth="2">
        <path d="M-5 72 C 8 66, 18 66, 30 72 S 52 78, 65 72 S 88 66, 105 72" />
      </g>
    </Svg>
  );
}

/** Grill: glossy black kettle with a chrome grate and flames, on a warm tile. */
export function GrillArt({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <rect width="100" height="100" fill="url(#grill-bg)" />
      {/* Flames. */}
      <g fill="url(#grill-flame)">
        <path d="M37 45c-5-6-1-12 2-16 0 5 4 6 4 10 0 3-2 5-6 6Z" />
        <path d="M50 45c-7-8-2-17 2-22 0 7 6 9 6 14 0 4-3 7-8 8Z" />
        <path d="M63 45c-5-6-1-12 2-16 0 5 4 6 4 10 0 3-2 5-6 6Z" />
      </g>
      <g filter="url(#grill-shadow)">
        {/* Legs. */}
        <g stroke="#1c1c1f" strokeWidth="4" strokeLinecap="round">
          <path d="M38 70 31 87M62 70l7 17M50 72v15" />
        </g>
        {/* Bowl with a highlight. */}
        <path d="M22 48h56a28 25 0 0 1-56 0Z" fill="url(#grill-bowl)" />
        <path d="M28 52h44c-2 8-9 14-22 15-9-1-16-4-20-9" fill="#fff" opacity="0.08" />
        <path d="M30 53c2 5 6 8 11 10" stroke="#fff" strokeOpacity="0.35" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        {/* Chrome grate rim. */}
        <rect x="19" y="44.5" width="62" height="5.5" rx="2.75" fill="url(#grill-chrome)" />
      </g>
    </Svg>
  );
}

/** Trash: a glossy green wheelie-style bin on white. */
export function TrashArt({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <LightTile />
      <g filter="url(#trash-shadow)">
        <path d="M27 34h46l-4.2 44.5a6 6 0 0 1-6 5.5H37.2a6 6 0 0 1-6-5.5L27 34Z" fill="url(#trash-body)" />
        {/* Ribs. */}
        <g stroke="#fff" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round">
          <path d="M41 43v31M50 43v31M59 43v31" />
        </g>
        {/* Lid and handle. */}
        <path d="M43 23.5a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3V27" fill="none" stroke="#17863a" strokeWidth="3.6" />
        <rect x="21" y="26" width="58" height="9" rx="4.5" fill="url(#trash-lid)" />
        <rect x="24" y="27.3" width="52" height="2.4" rx="1.2" fill="#fff" opacity="0.4" />
      </g>
    </Svg>
  );
}

const TASK_ROWS = [
  { y: 29, a: "#47a3ff", b: "#0a6cff" },
  { y: 50, a: "#ff6b61", b: "#e8261c" },
  { y: 71, a: "#ffb340", b: "#ff8a00" },
];

/** Tasks: Apple Reminders-style list on white. */
export function TasksArt({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <LightTile />
      {TASK_ROWS.map(({ y }) => (
        <g key={y}>
          <circle cx="26" cy={y} r="8.5" fill={`url(#tasks-dot-${y})`} />
          <circle cx="26" cy={y} r="5.6" fill="none" stroke="#fff" strokeWidth="1.8" />
          <rect x="42" y={y - 1.6} width="40" height="3.2" rx="1.6" fill="#d1d1d6" />
        </g>
      ))}
    </Svg>
  );
}

/** Leaderboard: a polished gold trophy on deep indigo. */
export function LeaderboardArt({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <rect width="100" height="100" fill="url(#lead-bg)" />
      <g filter="url(#lead-shadow)">
        {/* Handles. */}
        <g fill="none" stroke="url(#lead-gold)" strokeWidth="4.5">
          <path d="M33 28H24a9 9 0 0 0 9 15" />
          <path d="M67 28h9a9 9 0 0 1-9 15" />
        </g>
        {/* Cup, stem, base. */}
        <path d="M31 22h38v17a19 19 0 0 1-38 0V22Z" fill="url(#lead-gold)" />
        <path d="M45 57h10l2 10H43l2-10Z" fill="url(#lead-gold)" />
        <rect x="33" y="67" width="34" height="13" rx="3.5" fill="url(#lead-base)" />
        <rect x="40" y="71.5" width="20" height="4" rx="1.2" fill="url(#lead-gold)" opacity="0.9" />
        {/* Shine on the cup. */}
        <path d="M37 26v12c0 5 2 9 5 12" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" strokeLinecap="round" />
      </g>
    </Svg>
  );
}

/** Problems: a red warning sign on white. */
export function ProblemsArt({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <LightTile />
      <path
        filter="url(#prob-shadow)"
        fill="url(#prob-red)"
        stroke="url(#prob-red)"
        strokeWidth="8"
        strokeLinejoin="round"
        d="M50 22 80 75H20Z"
      />
      <path d="M50 26 31 59" stroke="#fff" strokeOpacity="0.3" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="46.2" y="40" width="7.6" height="21" rx="3.8" fill="#fff" />
      <circle cx="50" cy="69" r="4.2" fill="#fff" />
    </Svg>
  );
}

/** Shared gradients and filters for every icon. Render once, early in <body>. */
export function AppIconDefs() {
  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <defs>
        <linearGradient id="icon-light-tile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ececf0" />
        </linearGradient>
        <linearGradient id="home-house" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9a1f" />
          <stop offset="0.55" stopColor="#ffb51f" />
          <stop offset="1" stopColor="#ffd43b" />
        </linearGradient>
        <linearGradient id="home-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id="home-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#b35a00" floodOpacity="0.28" />
        </filter>
        <linearGradient id="pool-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fe3ff" />
          <stop offset="1" stopColor="#3fb5f5" />
        </linearGradient>
        <linearGradient id="pool-w1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2aa7f2" />
          <stop offset="1" stopColor="#0d78e0" />
        </linearGradient>
        <linearGradient id="pool-w2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a8ff0" />
          <stop offset="1" stopColor="#0a5fcc" />
        </linearGradient>
        <linearGradient id="pool-w3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f74e0" />
          <stop offset="1" stopColor="#0646b0" />
        </linearGradient>
        <linearGradient id="pool-chrome" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c9d3de" />
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#aab6c4" />
        </linearGradient>
        <linearGradient id="grill-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd34d" />
          <stop offset="1" stopColor="#ff7a1a" />
        </linearGradient>
        <linearGradient id="grill-bowl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4a50" />
          <stop offset="1" stopColor="#111114" />
        </linearGradient>
        <linearGradient id="grill-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff3b1f" />
          <stop offset="0.6" stopColor="#ff9500" />
          <stop offset="1" stopColor="#ffe066" />
        </linearGradient>
        <linearGradient id="grill-chrome" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9c0c8" />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="1" stopColor="#a7aeb7" />
        </linearGradient>
        <filter id="grill-shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#7a2a00" floodOpacity="0.35" />
        </filter>
        <linearGradient id="trash-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2fb552" />
          <stop offset="0.35" stopColor="#5fe081" />
          <stop offset="1" stopColor="#1f9a41" />
        </linearGradient>
        <linearGradient id="trash-lid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3ccf63" />
          <stop offset="1" stopColor="#17863a" />
        </linearGradient>
        <filter id="trash-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#0b5a22" floodOpacity="0.3" />
        </filter>
        {TASK_ROWS.map(({ y, a, b }) => (
          <linearGradient key={y} id={`tasks-dot-${y}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <linearGradient id="lead-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a78ff" />
          <stop offset="1" stopColor="#3a35c8" />
        </linearGradient>
        <linearGradient id="lead-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e0a000" />
          <stop offset="0.35" stopColor="#fff2a8" />
          <stop offset="0.6" stopColor="#ffd23f" />
          <stop offset="1" stopColor="#c98700" />
        </linearGradient>
        <linearGradient id="lead-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a3d1e" />
          <stop offset="1" stopColor="#2e1d0c" />
        </linearGradient>
        <filter id="lead-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#150f5c" floodOpacity="0.5" />
        </filter>
        <linearGradient id="prob-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff7a6e" />
          <stop offset="1" stopColor="#e3201a" />
        </linearGradient>
        <filter id="prob-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#8a0d08" floodOpacity="0.28" />
        </filter>
      </defs>
    </svg>
  );
}
