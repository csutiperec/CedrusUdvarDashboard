import Link from "next/link";
import styles from "./community.module.css";

type Option = { value: string; label: string; href: string };

/** Segmented control that switches views through the URL, so it works without JS. */
export function Segmented({ options, value, label }: { options: Option[]; value: string; label: string }) {
  return (
    <nav className={styles.segmented} aria-label={label}>
      {options.map((o) => (
        <Link
          key={o.value}
          href={o.href}
          replace
          scroll={false}
          className={`${styles.segment} ${o.value === value ? styles.segmentActive : ""}`}
          aria-current={o.value === value ? "page" : undefined}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}
