import type { PlatformStats, TrustTier } from "../domain/types";

export type FetchFn = (url: string, init?: { signal?: AbortSignal; headers?: Record<string, string>; method?: string; body?: string }) => Promise<{
  ok: boolean; status: number; json(): Promise<unknown>;
}>;

/** Every platform implements this. The core domain never sees raw platform responses. */
export interface PlatformAdapter {
  id: string;
  displayName: string;
  /** Highest tier this adapter can ever produce. */
  maxTrustTier: TrustTier;
  isEnabled(env: Record<string, string | undefined>): boolean;
  /** Returns a normalized handle or throws. Handles are untrusted input. */
  parseHandle(raw: string): string;
  profileUrl(handle: string): string;
  fetchStats(handle: string, fetchFn: FetchFn, signal?: AbortSignal): Promise<PlatformStats>;
}

export class AdapterError extends Error {}
