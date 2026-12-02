import type { Person } from "@/lib/schedules/types";
import styles from "./schedules.module.css";

export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export function displayName(person: Person | null | undefined): string {
  return person?.full_name?.trim() || "Resident";
}

export function Avatar({ person, size = 28 }: { person: Person | null; size?: number }) {
  const style = { width: size, height: size, fontSize: size * 0.4 };
  if (person?.avatar_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={styles.avatar} style={style} src={person.avatar_url} alt={displayName(person)} title={displayName(person)} referrerPolicy="no-referrer" />;
  }
  return (
    <span className={styles.avatar} style={style} title={displayName(person)} aria-label={displayName(person)}>
      {initials(person?.full_name)}
    </span>
  );
}

export function AvatarStack({ people, max = 4 }: { people: (Person | null)[]; max?: number }) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <span className={styles.avatarStack}>
      {shown.map((p, i) => (
        <Avatar key={p?.id ?? i} person={p} size={24} />
      ))}
      {extra > 0 && <span className={styles.avatarMore}>+{extra}</span>}
    </span>
  );
}
