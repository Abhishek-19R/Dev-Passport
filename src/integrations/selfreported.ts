import type { SyncResult } from "../domain/types";
import { AdapterError, type PlatformAdapter } from "./adapter";

const ALLOWED = ["problemsSolved", "badges", "stars"] as const;

/** Turns user-typed numbers into a SyncResult labelled self_reported. All input is validated. */
export function selfReported(a: PlatformAdapter, handle: string, input: Record<string, unknown>, now = new Date()): SyncResult {
  const metrics: Record<string, number> = {};
  for (const k of ALLOWED) {
    const v = input[k];
    if (v === undefined) continue;
    if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v > 100000) throw new AdapterError(`Invalid value for ${k}`);
    metrics[k] = v;
  }
  if (!Object.keys(metrics).length) throw new AdapterError("No stats provided");
  return { status: "ok", stats: { metrics, partial: false }, sourceUrl: a.profileUrl(a.parseHandle(handle)), fetchedAt: now.toISOString(), trustTier: "self_reported" };
}
