import type { SVGProps } from "react";

/** Minimal SF Symbols-style line icons. Inherit colour from `currentColor`. */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 22, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    ...props,
  };
}

export function HomeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

export function PoolIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M2 17c1.5 0 2.5-1 4-1s2.5 1 4 1 2.5-1 4-1 2.5 1 4 1 2.5-1 4-1" />
      <path d="M2 21c1.5 0 2.5-1 4-1s2.5 1 4 1 2.5-1 4-1 2.5 1 4 1 2.5-1 4-1" />
      <path d="M8 14V5a2 2 0 0 1 4 0" />
      <path d="M16 14V5a2 2 0 0 0-4 0" />
      <path d="M8 8h8M8 11.5h8" />
    </svg>
  );
}

export function GrillIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 10h16a8 8 0 0 1-16 0Z" />
      <path d="M8 18l-2 4M16 18l2 4M12 18v4" />
      <path d="M9 3c-1 1 1 2 0 4M13 3c-1 1 1 2 0 4M17 3c-1 1 1 2 0 4" />
    </svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 7h16" />
      <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
      <path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg {...base({ size: 16, strokeWidth: 2.2, ...props })}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function SignOutIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
      <path d="M10 17l-5-5 5-5M5 12h11" />
    </svg>
  );
}

export function FacebookIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden {...props}>
      <path
        fill="currentColor"
        d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.69.24 2.69.24v2.97h-1.52c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z"
      />
    </svg>
  );
}

export function TasksIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m4 6.5 1.5 1.5L8.5 5" />
      <path d="m4 12.5 1.5 1.5 3-3" />
      <path d="m4 18.5 1.5 1.5 3-3" />
      <path d="M12 7h8M12 13h8M12 19h8" />
    </svg>
  );
}

export function TrophyIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.9M17 6h2.5a2.5 2.5 0 0 1-2.6 3.9" />
      <path d="M12 14v3M8.5 21h7M9.5 21l.5-4h4l.5 4" />
    </svg>
  );
}

export function ProblemIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4.5M12 17h.01" />
    </svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 2.2, ...props })}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function PinIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

export function CameraIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

export function CommunityIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M17.5 14.5a5 5 0 0 1 4 5" />
    </svg>
  );
}

/* ---------- Filled glyphs ----------
   SF Symbols ".fill" style, used where iOS uses filled symbols: tab bars and
   app icon tiles. Holes are cut with even-odd fills so they stay see-through. */

function filled({ size = 22, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    fillRule: "evenodd" as const,
    clipRule: "evenodd" as const,
    "aria-hidden": true,
    ...props,
  };
}

/** Bold strokes for symbols that are line art even in their filled form. */
function bold(props: IconProps) {
  return base({ strokeWidth: 2.4, ...props });
}

export function HomeFillIcon(props: IconProps) {
  return (
    <svg {...filled(props)}>
      <path d="M11.36 3.23a1 1 0 0 1 1.28 0l8.6 7.17a1 1 0 0 1-1.28 1.54L19 11.08V19.5a2 2 0 0 1-2 2h-3V16a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v5.5H7a2 2 0 0 1-2-2v-8.42l-.96.86a1 1 0 0 1-1.28-1.54l8.6-7.17Z" />
    </svg>
  );
}

export function PoolFillIcon(props: IconProps) {
  return (
    <svg {...bold(props)}>
      <path d="M2.5 17c1.4 0 2.4-1 3.9-1s2.4 1 3.8 1 2.4-1 3.8-1 2.4 1 3.8 1 2.3-1 3.7-1" />
      <path d="M2.5 21c1.4 0 2.4-1 3.9-1s2.4 1 3.8 1 2.4-1 3.8-1 2.4 1 3.8 1 2.3-1 3.7-1" />
      <path d="M8 13.5V5a2 2 0 0 1 4 0M16 13.5V5a2 2 0 0 0-4 0M8 8.5h8" />
    </svg>
  );
}

export function GrillFillIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 2.2, ...props })}>
      <path d="M3.5 10h17a8.5 7.5 0 0 1-17 0Z" fill="currentColor" />
      <path d="M8 16.8 6.2 21.5M16 16.8l1.8 4.7M12 17.5v4" />
      <path d="M9 2.8c-1 1 1 2 0 3.7M13 2.8c-1 1 1 2 0 3.7M17 2.8c-1 1 1 2 0 3.7" />
    </svg>
  );
}

export function TrashFillIcon(props: IconProps) {
  return (
    <svg {...filled(props)}>
      <path d="M9 3.5A1.5 1.5 0 0 1 10.5 2h3A1.5 1.5 0 0 1 15 3.5V5h4.25a1 1 0 1 1 0 2H4.75a1 1 0 0 1 0-2H9V3.5Zm1.5.25V5h3V3.75h-3Z" />
      <path d="M5.8 8.5h12.4l-.86 11.64A2 2 0 0 1 15.35 22h-6.7a2 2 0 0 1-1.99-1.86L5.8 8.5Zm4.2 2.75a.9.9 0 0 0-.9.9v6a.9.9 0 1 0 1.8 0v-6a.9.9 0 0 0-.9-.9Zm4 0a.9.9 0 0 0-.9.9v6a.9.9 0 1 0 1.8 0v-6a.9.9 0 0 0-.9-.9Z" />
    </svg>
  );
}

export function TasksFillIcon(props: IconProps) {
  return (
    <svg {...bold(props)}>
      <path d="m3.8 6.3 1.7 1.7 3.2-3.3M3.8 12.3l1.7 1.7 3.2-3.3M3.8 18.3l1.7 1.7 3.2-3.3" />
      <path d="M12.5 7h7.5M12.5 13h7.5M12.5 19h7.5" />
    </svg>
  );
}

export function TrophyFillIcon(props: IconProps) {
  return (
    <svg {...filled(props)}>
      <path d="M6.5 2.5h11V9a5.5 5.5 0 0 1-11 0V2.5Z" />
      <path d="M10.6 14.3h2.8l.4 3.2h-3.6l.4-3.2ZM7.5 19.5A1.5 1.5 0 0 1 9 18h6a1.5 1.5 0 0 1 1.5 1.5v2h-9v-2Z" />
      <path
        d="M6.5 4.5H4.4a2.6 2.6 0 0 0 2.5 4.1M17.5 4.5h2.1a2.6 2.6 0 0 1-2.5 4.1"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ProblemFillIcon(props: IconProps) {
  return (
    <svg {...filled(props)}>
      <path d="M10.27 3.5a2 2 0 0 1 3.46 0l8.2 14.5A2 2 0 0 1 20.2 21H3.8a2 2 0 0 1-1.73-3l8.2-14.5ZM12 8.2a1.05 1.05 0 0 0-1.05 1.05v4.6a1.05 1.05 0 0 0 2.1 0v-4.6A1.05 1.05 0 0 0 12 8.2Zm0 7.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z" />
    </svg>
  );
}

export function CommunityFillIcon(props: IconProps) {
  return (
    <svg {...filled(props)}>
      <circle cx="9" cy="7.5" r="3.7" />
      <path d="M2.5 19.3c0-3.6 2.9-6.1 6.5-6.1s6.5 2.5 6.5 6.1a1.2 1.2 0 0 1-1.2 1.2H3.7a1.2 1.2 0 0 1-1.2-1.2Z" />
      <circle cx="17" cy="8.6" r="2.8" />
      <path d="M16.6 13.6c3.1 0 5.4 2 5.4 4.9a1 1 0 0 1-1 1h-3.7c.1-2.4-.6-4.4-2.1-5.8.4-.06.9-.1 1.4-.1Z" />
    </svg>
  );
}

/** A cedar, for the Cedrus Udvar app icon. */
export function CedarFillIcon(props: IconProps) {
  return (
    <svg {...filled(props)}>
      <path d="M12 1.8 7.3 7.6h2.4L5.6 12.4h2.8L3.6 18h7.2v4h2.4v-4h7.2l-4.8-5.6h2.8l-4.1-4.8h2.4L12 1.8Z" />
    </svg>
  );
}

export function GearIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.04 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.1-1.56 1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.04H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.04 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.03a1.7 1.7 0 0 0 1.56 1.04H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.56 1.04Z" />
    </svg>
  );
}

/** Filled gear for the Settings app-icon tile. */
export function GearFillIcon(props: IconProps) {
  return (
    <svg {...base({ ...props, fill: "currentColor", stroke: "none" })}>
      <path
        fillRule="evenodd"
        d="M10.3 2h3.4l.5 2.6c.6.2 1.2.5 1.7.9l2.5-.9 1.7 2.9-2 1.7c.1.6.1 1.3 0 1.9l2 1.7-1.7 2.9-2.5-.9c-.5.4-1.1.7-1.7.9l-.5 2.6h-3.4l-.5-2.6c-.6-.2-1.2-.5-1.7-.9l-2.5.9-1.7-2.9 2-1.7a6 6 0 0 1 0-1.9l-2-1.7 1.7-2.9 2.5.9c.5-.4 1.1-.7 1.7-.9L10.3 2ZM12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"
        transform="translate(0 1)"
      />
    </svg>
  );
}

/** Reminders-style list: coloured rings and grey lines. Fixed colours, for a white icon tile. */
export function RemindersArt({ size = 22 }: IconProps) {
  const rows = [
    { y: 6, ring: "#0a84ff" },
    { y: 12, ring: "#ff3b30" },
    { y: 18, ring: "#ff9500" },
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {rows.map(({ y, ring }) => (
        <g key={y}>
          <circle cx="5" cy={y} r="2.3" fill="#fff" stroke={ring} strokeWidth="1.5" />
          <circle cx="5" cy={y} r="1.05" fill={ring} />
          <rect x="9.5" y={y - 0.55} width="12" height="1.1" rx="0.55" fill="#c7c7cc" />
        </g>
      ))}
    </svg>
  );
}

/** Warning triangle with a white "!" drawn in, for a white icon tile. */
export function WarningArt({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <defs>
        <linearGradient id="warn-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff6b5f" />
          <stop offset="1" stopColor="#e8231e" />
        </linearGradient>
      </defs>
      <path
        d="M10.27 3.5a2 2 0 0 1 3.46 0l8.2 14.5A2 2 0 0 1 20.2 21H3.8a2 2 0 0 1-1.73-3l8.2-14.5Z"
        fill="url(#warn-fill)"
      />
      <rect x="10.95" y="8.2" width="2.1" height="6.7" rx="1.05" fill="#fff" />
      <circle cx="12" cy="17.3" r="1.2" fill="#fff" />
    </svg>
  );
}

/** Green bin with a darker lid, for a white icon tile. */
export function BinArt({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <defs>
        <linearGradient id="bin-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5ade7c" />
          <stop offset="1" stopColor="#23a947" />
        </linearGradient>
      </defs>
      <path d="M5.6 8.4h12.8l-.95 11.8A2 2 0 0 1 15.46 22H8.54a2 2 0 0 1-1.99-1.8L5.6 8.4Z" fill="url(#bin-body)" />
      <path d="M9.5 11.2v7.6M14.5 11.2v7.6" stroke="#fff" strokeOpacity="0.75" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="3.6" y="5" width="16.8" height="2.6" rx="1.3" fill="#1e8f3c" />
      <path d="M9.4 5V3.6A1.3 1.3 0 0 1 10.7 2.3h2.6a1.3 1.3 0 0 1 1.3 1.3V5" fill="none" stroke="#1e8f3c" strokeWidth="1.6" />
    </svg>
  );
}

/**
 * Apple Settings-style gear: a silver toothed outer ring, a darker inner
 * gear and three spokes meeting at a hub. Fixed colours, for a grey tile.
 */
export function SettingsGearArt({ size = 22 }: IconProps) {
  const outerTeeth = Array.from({ length: 32 }, (_, i) => i * 11.25);
  const innerTeeth = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <linearGradient id="gear-silver" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fbfbfd" />
          <stop offset="1" stopColor="#c4c4ca" />
        </linearGradient>
        <linearGradient id="gear-inner" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8a8a90" />
          <stop offset="1" stopColor="#5d5d63" />
        </linearGradient>
      </defs>
      {/* Outer gear: teeth plus a ring. */}
      <g fill="url(#gear-silver)">
        {outerTeeth.map((a) => (
          <rect key={a} x="47" y="4" width="6" height="10" rx="1.2" transform={`rotate(${a} 50 50)`} />
        ))}
      </g>
      <circle cx="50" cy="50" r="34.5" fill="none" stroke="url(#gear-silver)" strokeWidth="5.5" />
      {/* Inner gear, set back in a darker grey. */}
      <circle cx="50" cy="50" r="30.5" fill="#6e6e74" />
      <g fill="url(#gear-inner)">
        {innerTeeth.map((a) => (
          <rect key={a} x="48.5" y="21" width="3" height="5" rx="0.6" transform={`rotate(${a} 50 50)`} />
        ))}
      </g>
      <circle cx="50" cy="50" r="23.5" fill="none" stroke="url(#gear-inner)" strokeWidth="3.2" />
      <circle cx="50" cy="50" r="21.5" fill="#76767c" />
      {/* Three spokes and the hub. */}
      <g stroke="url(#gear-silver)" strokeWidth="5.5" strokeLinecap="round">
        {[90, 210, 330].map((a) => (
          <line key={a} x1="50" y1="50" x2="50" y2="29" transform={`rotate(${a} 50 50)`} />
        ))}
      </g>
      <circle cx="50" cy="50" r="7" fill="url(#gear-silver)" />
      <circle cx="50" cy="50" r="2.6" fill="#8e8e93" />
    </svg>
  );
}
