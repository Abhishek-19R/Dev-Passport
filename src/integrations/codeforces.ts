import { AdapterError, type PlatformAdapter } from "./adapter";

// Fixed host: user input only ever goes into an encoded query value (SSRF-safe).
const API = "https://codeforces.com/api";
const HANDLE_RE = /^[A-Za-z0-9_.-]{3,24}$/;
const MAX_SUBMISSIONS = 10000;

interface CfEnvelope<T> { status: string; result?: T; comment?: string }
interface CfUser { rating?: number; maxRating?: number }
interface CfSubmission { verdict?: string; problem: { contestId?: number; index: string } }

export const codeforces: PlatformAdapter = {
  id: "codeforces",
  displayName: "Codeforces",
  maxTrustTier: "verified",
  isEnabled: (env) => env.ENABLE_CODEFORCES !== "false",
  parseHandle(raw) {
    const h = raw.trim();
    if (!HANDLE_RE.test(h)) throw new AdapterError("Invalid Codeforces handle");
    return h;
  },
  profileUrl: (h) => `https://codeforces.com/profile/${encodeURIComponent(h)}`,
  async fetchStats(handle, fetchFn, signal) {
    const q = encodeURIComponent(handle);
    const [infoRes, statusRes] = await Promise.all([
      fetchFn(`${API}/user.info?handles=${q}`, { signal }),
      fetchFn(`${API}/user.status?handle=${q}&from=1&count=${MAX_SUBMISSIONS}`, { signal }),
    ]);
    if (!infoRes.ok || !statusRes.ok) throw new AdapterError("Codeforces API error");
    const info = (await infoRes.json()) as CfEnvelope<CfUser[]>;
    const status = (await statusRes.json()) as CfEnvelope<CfSubmission[]>;
    if (info.status !== "OK" || !info.result?.[0]) throw new AdapterError("Codeforces user not found");
    if (status.status !== "OK" || !Array.isArray(status.result)) throw new AdapterError("Codeforces submissions unavailable");

    // Untrusted data: count distinct accepted problems, ignore malformed rows.
    const solved = new Set<string>();
    for (const s of status.result) {
      if (s?.verdict === "OK" && s.problem && typeof s.problem.index === "string") {
        solved.add(`${s.problem.contestId ?? "x"}-${s.problem.index}`);
      }
    }
    const user = info.result[0];
    const metrics: Record<string, number> = { problemsSolved: solved.size };
    if (Number.isFinite(user.rating)) metrics.rating = user.rating as number;
    if (Number.isFinite(user.maxRating)) metrics.maxRating = user.maxRating as number;
    return { metrics, partial: status.result.length >= MAX_SUBMISSIONS };
  },
};
