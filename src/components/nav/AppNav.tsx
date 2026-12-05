"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { useOptimisticLink } from "@/components/ui/useOptimisticLink";
import { SignOutIcon } from "@/components/ui/icons";
import { navGroups, navItems, tabItems } from "./navItems";
import styles from "./AppNav.module.css";

type AppNavProps = { userName: string; avatarUrl?: string | null };

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/**
 * Navigation in the Liquid Glass layer: a floating sidebar on iPad/Mac widths
 * and a floating tab bar on phones. Both sit above the content, never in it.
 */
export function AppNav({ userName, avatarUrl }: AppNavProps) {
  // Highlight the tapped item straight away, not when the next page arrives.
  const { current: pathname, onClick } = useOptimisticLink(usePathname(), { scroll: true });

  return (
    <>
      <aside className={`${styles.sidebar} glass`}>
        <div className={styles.account}>
          <Avatar name={userName} src={avatarUrl} size={36} />
          <div className={styles.accountText}>
            <span className={styles.userName}>{userName}</span>
            <span className={styles.place}>Cedrus Udvar</span>
          </div>
          <form action="/auth/signout" method="post">
            <button className={styles.signOut} type="submit" aria-label="Sign out" title="Sign out">
              <SignOutIcon size={17} />
            </button>
          </form>
        </div>

        <nav aria-label="Main" className={styles.groups}>
          {navGroups.map((group) => (
            <div key={group}>
              {group !== "Home" && <p className={styles.groupTitle}>{group}</p>}
              <ul className={styles.list}>
                {navItems
                  .filter((item) => item.group === group)
                  .map(({ href, label, icon: Icon }) => {
                    const active = isActive(pathname, href);
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          onClick={onClick(href, href)}
                          className={`${styles.link} ${active ? styles.active : ""}`}
                          aria-current={active ? "page" : undefined}
                        >
                          <Icon size={20} className={styles.linkIcon} />
                          {label}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <nav className={`${styles.tabBar} glass`} aria-label="Main">
        {tabItems.map(({ href, label, icon: Icon, match }) => {
          const active = match.some((m) => isActive(pathname, m));
          return (
            <Link
              key={href}
              href={href}
              onClick={onClick(href, href)}
              className={`${styles.tab} ${active ? styles.tabActive : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={24} strokeWidth={active ? 2.2 : 1.8} />
              <span className={styles.tabLabel}>{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
