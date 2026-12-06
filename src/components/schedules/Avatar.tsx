"use client";

import { Avatar as UiAvatar } from "@/components/ui/Avatar";
import { useI18n } from "@/lib/i18n/client";
import { displayName, type Person } from "@/lib/schedules/types";
import styles from "./schedules.module.css";

export function Avatar({ person, size = 28 }: { person: Person | null; size?: number }) {
  const { t } = useI18n();
  const name = displayName(person, t.common.resident);
  return (
    <span title={name} style={{ display: "inline-flex", borderRadius: "50%" }}>
      <UiAvatar name={name} src={person?.avatar_url} size={size} />
    </span>
  );
}

export function AvatarStack({ people, max = 4 }: { people: (Person | null)[]; max?: number }) {
  const { t } = useI18n();
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <span className={styles.avatarStack} aria-label={people.map((p) => displayName(p, t.common.resident)).join(", ")}>
      {shown.map((p, i) => (
        <Avatar key={p?.id ?? i} person={p} size={24} />
      ))}
      {extra > 0 && <span className={styles.avatarMore}>+{extra}</span>}
    </span>
  );
}
