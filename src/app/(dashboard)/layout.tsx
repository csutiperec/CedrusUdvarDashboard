import { AppNav } from "@/components/nav/AppNav";
import { requireUser } from "@/lib/auth";
import styles from "./layout.module.css";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireUser();

  return (
    <>
      <AppNav userName={user.name} avatarUrl={user.avatarUrl} />
      <main className={styles.main}>
        <div className={styles.content}>{children}</div>
      </main>
    </>
  );
}
