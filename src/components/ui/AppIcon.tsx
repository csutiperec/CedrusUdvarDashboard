import type { ComponentType } from "react";
import styles from "./AppIcon.module.css";

type AppIconProps = {
  /** A filled glyph from icons.tsx. */
  icon: ComponentType<{ size?: number }>;
  /** System colour, e.g. "var(--orange)". */
  tint: string;
  size?: number;
  className?: string;
};

/**
 * Icon tile in the iOS 27 app icon style: a squircle with a soft colour
 * gradient, a separate glyph layer that sits slightly above it, and sharp
 * specular highlights on the top and bottom edges. In dark mode it switches
 * to a dark tile with a coloured glyph, like iOS dark icons.
 */
export function AppIcon({ icon: Icon, tint, size = 32, className }: AppIconProps) {
  return (
    <span
      className={`${styles.icon} ${className ?? ""}`}
      style={{ "--tint": tint, "--size": `${size}px` } as React.CSSProperties}
      aria-hidden
    >
      <span className={styles.glyph}>
        <Icon size={Math.round(size * 0.6)} />
      </span>
    </span>
  );
}
