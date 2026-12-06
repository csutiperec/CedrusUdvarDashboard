import type { ComponentType } from "react";
import {
  BinArt,
  CedarFillIcon,
  GrillFillIcon,
  HomeFillIcon,
  PoolFillIcon,
  RemindersArt,
  TrophyFillIcon,
  WarningArt,
} from "./icons";
import styles from "./AppIcon.module.css";

type Glyph = ComponentType<{ size?: number }>;

/**
 * The app's icons, drawn the way Apple's current icons are: either a rich
 * colour gradient with a white symbol (Mail, Keynote) or a white tile with
 * colourful artwork (Reminders, Notes, Drive).
 */
const APPS = {
  overview: { glyph: HomeFillIcon, bg: "linear-gradient(180deg, #6cc1ff, #1877f2)", scale: 0.6 },
  pool: { glyph: PoolFillIcon, bg: "linear-gradient(180deg, #6fe0ff, #0f8ff0)", scale: 0.62 },
  grill: { glyph: GrillFillIcon, bg: "linear-gradient(180deg, #ffbe4d, #ff5f1f)", scale: 0.6 },
  trash: { glyph: BinArt, bg: "light", scale: 0.68 },
  tasks: { glyph: RemindersArt, bg: "light", scale: 0.72 },
  leaderboard: { glyph: TrophyFillIcon, bg: "linear-gradient(180deg, #ffe46b, #ffbb00)", scale: 0.6 },
  problems: { glyph: WarningArt, bg: "light", scale: 0.66 },
  // The real macOS Settings icon (cropped from Peter's screenshot): we're all on Macs.
  settings: { image: "/icons/settings.png" },
  cedar: { glyph: CedarFillIcon, bg: "linear-gradient(180deg, #6be38a, #17994a)", scale: 0.62 },
} satisfies Record<string, { glyph: Glyph; bg: string; scale: number } | { image: string }>;

export type AppKey = keyof typeof APPS;

/** Which icon goes with each page. */
export const APP_FOR_HREF: Record<string, AppKey> = {
  "/": "overview",
  "/pool": "pool",
  "/grill": "grill",
  "/trash": "trash",
  "/tasks": "tasks",
  "/leaderboard": "leaderboard",
  "/problems": "problems",
  "/settings": "settings",
};

type AppIconProps = {
  size?: number;
  className?: string;
} & ({ app: AppKey } | { icon: Glyph; tint: string });

/**
 * Icon tile in Apple's current icon style: squircle, layered artwork with a
 * crisp shadow under the symbol, sharp rim and static highlights on the top
 * and bottom edges. Pass `app` for one of the app's own icons, or a filled
 * glyph and a system colour for anything else.
 */
export function AppIcon(props: AppIconProps) {
  const size = props.size ?? 32;
  let Glyph: Glyph;
  let background: string;
  let scale = 0.6;
  let light = false;
  if ("app" in props) {
    const app = APPS[props.app];
    if ("image" in app) {
      return (
        // A small fixed bitmap; next/image adds nothing here.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={app.image}
          alt=""
          width={size}
          height={size}
          className={`${styles.icon} ${styles.image} ${props.className ?? ""}`}
          style={{ "--size": `${size}px` } as React.CSSProperties}
          aria-hidden
        />
      );
    }
    Glyph = app.glyph;
    light = app.bg === "light";
    background = light ? "" : app.bg;
    scale = app.scale;
  } else {
    Glyph = props.icon;
    background = `linear-gradient(180deg, color-mix(in srgb, ${props.tint} 70%, #fff), ${props.tint} 55%, color-mix(in srgb, ${props.tint} 85%, #000))`;
  }

  return (
    <span
      className={`${styles.icon} ${light ? styles.light : ""} ${props.className ?? ""}`}
      style={{ "--size": `${size}px`, ...(background ? { background } : {}) } as React.CSSProperties}
      aria-hidden
    >
      <span className={styles.glyph}>
        <Glyph size={Math.round(size * scale)} />
      </span>
    </span>
  );
}
