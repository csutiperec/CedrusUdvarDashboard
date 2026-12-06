import type { ComponentType } from "react";
import {
  GrillArt,
  HomeArt,
  LeaderboardArt,
  PoolArt,
  ProblemsArt,
  TasksArt,
  TrashArt,
} from "./appIconArt";
import styles from "./AppIcon.module.css";

type Glyph = ComponentType<{ size?: number }>;

/**
 * The app's icons: full-tile artwork in Apple's style (see appIconArt.tsx),
 * or a finished bitmap.
 */
const APPS = {
  // Cedrus Udvar itself and the Overview: an Apple Home-style house.
  cedar: { art: HomeArt },
  overview: { art: HomeArt },
  pool: { art: PoolArt },
  grill: { art: GrillArt },
  trash: { art: TrashArt },
  tasks: { art: TasksArt },
  leaderboard: { art: LeaderboardArt },
  problems: { art: ProblemsArt },
  // The real macOS Settings icon (cropped from Peter's screenshot): we're all on Macs.
  settings: { image: "/icons/settings.png" },
} satisfies Record<string, { art: ComponentType<{ size: number }> } | { image: string }>;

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
  const sizeVar = { "--size": `${size}px` } as React.CSSProperties;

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
          style={sizeVar}
          aria-hidden
        />
      );
    }
    const Art = app.art;
    return (
      <span className={`${styles.icon} ${styles.art} ${props.className ?? ""}`} style={sizeVar} aria-hidden>
        <Art size={size} />
      </span>
    );
  }

  const Glyph = props.icon;
  const background = `linear-gradient(180deg, color-mix(in srgb, ${props.tint} 70%, #fff), ${props.tint} 55%, color-mix(in srgb, ${props.tint} 85%, #000))`;
  return (
    <span className={`${styles.icon} ${props.className ?? ""}`} style={{ ...sizeVar, background }} aria-hidden>
      <span className={styles.glyph}>
        <Glyph size={Math.round(size * 0.6)} />
      </span>
    </span>
  );
}
