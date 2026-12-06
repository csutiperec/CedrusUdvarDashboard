import type { ReactNode } from "react";
import { AppIcon, type AppKey } from "./AppIcon";
import styles from "./PageHeader.module.css";

type PageHeaderProps = {
  title: string;
  eyebrow?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  /** App icon shown before the title, as in an iCloud widget header. */
  app?: AppKey;
};

/**
 * Header band of a page window: app icon, title and a one-line subtitle on a
 * translucent tinted strip, like the header of an iCloud.com widget.
 */
export function PageHeader({ title, eyebrow, subtitle, actions, app }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      {app && <AppIcon app={app} size={48} className={styles.icon} />}
      <div className={styles.text}>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
