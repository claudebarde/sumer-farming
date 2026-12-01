import { useEffect, useState } from "react";
import type { FestivalStatus } from "../../schemas/festival";
import { fetchFestival, FESTIVAL_UPDATED } from "../api/festival";

/** Player-scoped saved status; keep valid intervals through transient network errors. */
export function useFestival(farmId: string | undefined) {
  const [saved, setSaved] = useState<{ farmId: string; status: FestivalStatus; offset: number } | null>(null);
  useEffect(() => {
    if (!farmId) return;
    let stopped = false;
    let request: AbortController | null = null;
    const refresh = async () => {
      if (document.hidden) return;
      request?.abort();
      const controller = new AbortController(); request = controller;
      try {
        const status = await fetchFestival(AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]));
        if (!stopped && !controller.signal.aborted) setSaved({ farmId, status, offset: status.serverTime - Date.now() });
      } catch { /* Retain saved expiry; retry on visibility, registration, or the next poll. */ }
    };
    void refresh();
    const interval = window.setInterval(() => void refresh(), 30000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener(FESTIVAL_UPDATED, refresh);
    return () => { stopped = true; request?.abort(); window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh); window.removeEventListener(FESTIVAL_UPDATED, refresh); };
  }, [farmId]);
  return saved?.farmId === farmId ? saved : null;
}
