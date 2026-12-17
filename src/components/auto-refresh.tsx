"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Memperbarui data server component secara berkala saat tab terlihat. */
export function AutoRefresh({
  intervalMs = 5 * 60_000,
}: {
  intervalMs?: number;
}) {
  const router = useRouter();

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [router, intervalMs]);

  return null;
}
