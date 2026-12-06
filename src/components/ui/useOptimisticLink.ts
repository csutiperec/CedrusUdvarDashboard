"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { usePendingScope } from "./PendingScope";

/**
 * Selection that moves the moment a link is tapped, while the router fetches
 * the new page in the background. Ordinary links stay links (prefetch, open in
 * new tab, works without JS); only a plain left click is taken over.
 */
export function useOptimisticLink<T>(value: T, { replace = false, scroll = false } = {}) {
  const router = useRouter();
  const scope = usePendingScope();
  const [, localStart] = useTransition();
  const startTransition = scope?.startTransition ?? localStart;
  const [current, setCurrent] = useOptimistic(value);

  function onClick(next: T, href: string) {
    return (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      e.preventDefault();
      startTransition(() => {
        setCurrent(next);
        if (replace) router.replace(href, { scroll });
        else router.push(href, { scroll });
      });
    };
  }

  return { current, onClick };
}
