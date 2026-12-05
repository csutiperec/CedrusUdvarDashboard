"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useOptimisticLink } from "@/components/ui/useOptimisticLink";
import styles from "./community.module.css";

const pages = [
  { href: "/tasks", label: "Tasks" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/problems", label: "Problems" },
];

/**
 * Phones only: the Community tab holds three pages, switched with a segmented
 * control at the top, so the tab bar stays at five tabs.
 */
export function CommunitySwitcher() {
  const { current, onClick } = useOptimisticLink(usePathname());
  return (
    <nav className={`${styles.segmented} ${styles.switcher}`} aria-label="Community">
      {pages.map((p) => {
        const active = current.startsWith(p.href);
        return (
          <Link
            key={p.href}
            href={p.href}
            onClick={onClick(p.href, p.href)}
            className={`${styles.segment} ${active ? styles.segmentActive : ""}`}
            aria-current={active ? "page" : undefined}
          >
            {p.label}
          </Link>
        );
      })}
    </nav>
  );
}
