"use client";

import { createContext, useContext, useTransition, type TransitionStartFunction } from "react";
import styles from "./PendingScope.module.css";

type Scope = { isPending: boolean; startTransition: TransitionStartFunction };

const PendingContext = createContext<Scope | null>(null);

/**
 * Groups controls that change the URL (day picker, segmented control) with the
 * content they update. While the new view loads, the old content fades a little
 * so the tap is acknowledged at once instead of looking ignored.
 */
export function PendingScope({ children }: { children: React.ReactNode }) {
  const [isPending, startTransition] = useTransition();
  return (
    <PendingContext.Provider value={{ isPending, startTransition }}>
      <div className={styles.scope} data-pending={isPending || undefined}>
        {children}
      </div>
    </PendingContext.Provider>
  );
}

/** Area inside a PendingScope that dims while the next view loads. */
export function PendingContent({ children }: { children: React.ReactNode }) {
  return <div className={styles.content}>{children}</div>;
}

export function usePendingScope(): Scope | null {
  return useContext(PendingContext);
}
