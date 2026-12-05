"use client";

import Link from "next/link";
import { useOptimisticLink } from "@/components/ui/useOptimisticLink";
import styles from "./community.module.css";

type Option = { value: string; label: string; href: string };

/** Segmented control that switches views through the URL, so it works without JS. */
export function Segmented({ options, value, label }: { options: Option[]; value: string; label: string }) {
  const { current, onClick } = useOptimisticLink(value, { replace: true });
  return (
    <nav className={styles.segmented} aria-label={label}>
      {options.map((o) => (
        <Link
          key={o.value}
          href={o.href}
          replace
          scroll={false}
          onClick={onClick(o.value, o.href)}
          className={`${styles.segment} ${o.value === current ? styles.segmentActive : ""}`}
          aria-current={o.value === current ? "page" : undefined}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}
