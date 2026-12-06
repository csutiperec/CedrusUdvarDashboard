"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useOptimisticLink } from "@/components/ui/useOptimisticLink";
import { useI18n } from "@/lib/i18n/client";
import styles from "./community.module.css";

const pages = ["/tasks", "/leaderboard", "/problems"];

/**
 * Phones only: the Community tab holds three pages, switched with a segmented
 * control at the top, so the tab bar stays at five tabs.
 */
export function CommunitySwitcher() {
  const { current, onClick } = useOptimisticLink(usePathname());
  const { t } = useI18n();
  return (
    <nav className={`${styles.segmented} ${styles.switcher}`} aria-label={t.nav.groups.Community}>
      {pages.map((href) => {
        const active = current.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onClick(href, href)}
            className={`${styles.segment} ${active ? styles.segmentActive : ""}`}
            aria-current={active ? "page" : undefined}
          >
            {t.nav.items[href]}
          </Link>
        );
      })}
    </nav>
  );
}
