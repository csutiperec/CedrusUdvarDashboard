import type { HTMLAttributes } from "react";
import styles from "./Card.module.css";

type CardProps = HTMLAttributes<HTMLDivElement> & { interactive?: boolean };

/** Rounded, softly-shadowed surface, like an iOS inset-grouped cell. */
export function Card({ interactive, className, ...props }: CardProps) {
  const classes = [styles.card, interactive && styles.interactive, className]
    .filter(Boolean)
    .join(" ");
  return <div className={classes} {...props} />;
}
