import type { SyncResult } from "../domain/types";
import type { FetchFn, PlatformAdapter } from "./adapter";

/** Never throws. On failure, keeps the previous data and marks it stale. */
export async function syncPlatform(
  adapter: PlatformAdapter, handle: string, fetchFn: FetchFn,
  previous: SyncResult | null = null, timeoutMs = 8000, now: () => Date = () => new Date(),
): Promise<SyncResult> {
  const sourceUrl = adapter.profileUrl(handle);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const stats = await adapter.fetchStats(handle, fetchFn, ctrl.signal);
    return { status: "ok", stats, sourceUrl, fetchedAt: now().toISOString(), trustTier: adapter.maxTrustTier };
  } catch (e) {
    const error = e instanceof Error ? e.message : "Unknown error";
    if (previous?.stats) return { ...previous, status: "stale", error };
    return { status: "error", stats: null, sourceUrl, fetchedAt: now().toISOString(), trustTier: "link_only", error };
  } finally {
    clearTimeout(timer);
  }
}
