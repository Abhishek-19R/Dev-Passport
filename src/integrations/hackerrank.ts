import { AdapterError, type PlatformAdapter } from "./adapter";

const HANDLE_RE = /^[A-Za-z0-9_]{1,40}$/;
const ENDPOINT = (handle: string) => `https://www.hackerrank.com/rest/hackers/${encodeURIComponent(handle)}/badges`;

interface HrBadgeModel {
  badge_name?: string;
  stars?: number;
  total_stars?: number;
  solved?: number;
}
interface HrResponse {
  status?: boolean;
  models?: HrBadgeModel[];
}

export const hackerrank: PlatformAdapter = {
  id: "hackerrank",
  displayName: "HackerRank",
  maxTrustTier: "public_unofficial",
  isEnabled: () => true,
  parseHandle(raw) {
    const h = raw.trim();
    if (!HANDLE_RE.test(h)) throw new AdapterError("Invalid HackerRank username");
    return h;
  },
  profileUrl: (h) => `https://www.hackerrank.com/profile/${encodeURIComponent(h)}`,
  async fetchStats(handle, fetchFn, signal) {
    const res = await fetchFn(ENDPOINT(handle), {
      signal,
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!res.ok) throw new AdapterError(`HackerRank responded ${res.status}`);
    const data = ((await res.json()) as HrResponse);
    if (!data || data.status === false) throw new AdapterError("HackerRank user not found");

    const models = data.models ?? [];
    const badges = models
      .filter((m) => typeof m.badge_name === "string" && typeof m.stars === "number" && m.stars > 0)
      .map((m) => {
        const max = typeof m.total_stars === "number" && m.total_stars > 0 ? m.total_stars : 5;
        const stars = Math.min(m.stars!, max);
        return {
          name: m.badge_name!.slice(0, 30),
          stars,
          maxStars: max,
          label: stars === max ? "5★ Gold Badge" : `${stars} Stars`,
        };
      });

    return {
      metrics: { badges: badges.length },
      partial: false,
      badges: badges.length > 0 ? badges : undefined,
    };
  },
};
