"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { useOptimisticLink } from "@/components/ui/useOptimisticLink";
import { SignOutIcon } from "@/components/ui/icons";
import { navGroups, navItems } from "./navItems";
import styles from "./AppNav.module.css";

type AppNavProps = { userName: string; avatarUrl?: string | null };

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function AppNav({ userName, avatarUrl }: AppNavProps) {
  // Highlight the tapped tab straight away, not when the next page arrives.
  const { current: pathname, onClick } = useOptimisticLink(usePathname(), { scroll: true });

  return (
    <>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden>
            C
          </span>
          Cedrus Udvar
        </div>

        <nav aria-label="Main" className={styles.groups}>
          {navGroups.map((group) => (
            <div key={group}>
              {group !== "Home" && <p className={styles.groupTitle}>{group}</p>}
              <ul className={styles.list}>
                {navItems
                  .filter((item) => item.group === group)
                  .map(({ href, label, icon: Icon, tint }) => {
                    const active = isActive(pathname, href);
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          onClick={onClick(href, href)}
                          className={`${styles.link} ${active ? styles.active : ""}`}
                          aria-current={active ? "page" : undefined}
                        >
                          <span className={styles.iconTile} style={{ background: tint }}>
                            <Icon size={18} />
                          </span>
                          {label}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </nav>

        <div className={styles.footer}>
          <Avatar name={userName} src={avatarUrl} size={32} />
          <span className={styles.userName}>{userName}</span>
          <form action="/auth/signout" method="post">
            <button className={styles.signOut} type="submit" aria-label="Sign out" title="Sign out">
              <SignOutIcon size={18} />
            </button>
          </form>
        </div>
      </aside>

      <nav className={styles.tabBar} aria-label="Main">
        {navItems.map(({ href, short, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onClick(href, href)}
              className={`${styles.tab} ${active ? styles.tabActive : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={22} />
              {short}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
