import styles from "./Avatar.module.css";

type AvatarProps = { name: string; src?: string | null; size?: number };

export function Avatar({ name, src, size = 36 }: AvatarProps) {
  if (src) {
    return (
      // Facebook avatar URLs are signed and short-lived, so skip next/image.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={styles.avatar}
        src={src}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
      />
    );
  }
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return (
    <span
      className={styles.avatar}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden
    >
      {initials || "?"}
    </span>
  );
}
