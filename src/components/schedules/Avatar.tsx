import { Avatar as UiAvatar } from "@/components/ui/Avatar";
import type { Person } from "@/lib/schedules/types";
import styles from "./schedules.module.css";

export function displayName(person: Person | null | undefined): string {
  return person?.full_name?.trim() || "Resident";
}

export function Avatar({ person, size = 28 }: { person: Person | null; size?: number }) {
  return (
    <span title={displayName(person)} style={{ display: "inline-flex", borderRadius: "50%" }}>
      <UiAvatar name={displayName(person)} src={person?.avatar_url} size={size} />
    </span>
  );
}

export function AvatarStack({ people, max = 4 }: { people: (Person | null)[]; max?: number }) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <span className={styles.avatarStack} aria-label={people.map(displayName).join(", ")}>
      {shown.map((p, i) => (
        <Avatar key={p?.id ?? i} person={p} size={24} />
      ))}
      {extra > 0 && <span className={styles.avatarMore}>+{extra}</span>}
    </span>
  );
}
