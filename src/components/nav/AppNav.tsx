"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppIcon, APP_FOR_HREF } from "@/components/ui/AppIcon";
import { Avatar } from "@/components/ui/Avatar";
import { useOptimisticLink } from "@/components/ui/useOptimisticLink";
import { useI18n } from "@/lib/i18n/client";
import { navItems, tabItems } from "./navItems";
import styles from "./AppNav.module.css";

type AppNavProps = { userName: string; avatarUrl?: string | null };

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/**
 * iCloud.com-style navigation: a translucent bar across the top with the app
 * name, the pages and your avatar (which opens Settings). Phones also get a
 * floating tab bar at the bottom.
 */
export function AppNav({ userName, avatarUrl }: AppNavProps) {
  // Highlight the tapped item straight away, not when the next page arrives.
  const { current: pathname, onClick } = useOptimisticLink(usePathname(), { scroll: true });
  const { t } = useI18n();
  const settingsActive = isActive(pathname, "/settings");

  return (
    <>
      <header className={styles.topBar}>
        <Link href="/" onClick={onClick("/", "/")} className={styles.brand}>
          <AppIcon app="cedar" size={26} />
          <span>{t.app.name}</span>
        </Link>

        <nav aria-label={t.nav.main} className={styles.links}>
          {navItems.map(({ href }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onClick(href, href)}
                className={`${styles.link} ${active ? styles.active : ""}`}
                aria-current={active ? "page" : undefined}
                title={t.nav.items[href]}
              >
                <AppIcon app={APP_FOR_HREF[href]} size={20} />
                <span className={styles.linkLabel}>{t.nav.items[href]}</span>
              </Link>
            );
          })}
        </nav>

        <Link
          href="/settings"
          onClick={onClick("/settings", "/settings")}
          className={`${styles.account} ${settingsActive ? styles.accountActive : ""}`}
          aria-label={t.common.settings}
          title={`${userName} · ${t.common.settings}`}
          aria-current={settingsActive ? "page" : undefined}
        >
          <Avatar name={userName} src={avatarUrl} size={32} />
        </Link>
      </header>

      <nav className={`${styles.tabBar} glass`} aria-label={t.nav.main}>
        {tabItems.map(({ href, tab, icon: Icon, match }) => {
          const active = match.some((m) => isActive(pathname, m));
          return (
            <Link
              key={href}
              href={href}
              onClick={onClick(href, href)}
              className={`${styles.tab} ${active ? styles.tabActive : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={24} />
              <span className={styles.tabLabel}>{t.nav.tabs[tab]}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
