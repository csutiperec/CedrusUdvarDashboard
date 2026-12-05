import type { Metadata } from "next";
import { AppIcon } from "@/components/ui/AppIcon";
import { CedarFillIcon } from "@/components/ui/icons";
import { FacebookButton } from "./FacebookButton";
import styles from "./login.module.css";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <AppIcon icon={CedarFillIcon} tint="var(--green)" size={84} className={styles.appIcon} />
        <h1 className={styles.title}>Cedrus Udvar</h1>
        <p className={styles.subtitle}>Pool, grill and trash schedules for residents.</p>
        <FacebookButton next={next} />
        {error && (
          <p className={styles.error} role="alert">
            Sign-in didn&apos;t complete. Please try again.
          </p>
        )}
        <p className={styles.fineprint}>
          We only use your Facebook name and profile picture.
        </p>
      </div>
    </main>
  );
}
