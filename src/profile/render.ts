import type { Profile, PlatformEntry } from "./demo";

export const TIER_LABEL = { verified: "Verified", public_unofficial: "Public data", self_reported: "Self-reported", link_only: "Link only" } as const;
const NAMES: Record<string, string> = { publicRepos: "public repos", followers: "followers", problemsSolved: "problems solved", rating: "rating", maxRating: "max rating", contests: "contests", badges: "5★ gold badges" };

/** Keys rendered visually (difficulty bar, badges) so they should NOT appear in the flat text summary. */
const VISUAL_KEYS = new Set(["easySolved", "mediumSolved", "hardSolved"]);

export const describeMetrics = (e: PlatformEntry) => {
  const text = Object.entries(e.metrics)
    .filter(([k]) => !VISUAL_KEYS.has(k))
    .map(([k, v]) => {
      if (k === "badges") return `${v} Gold Badge${v === 1 ? "" : "s"} (5★)`;
      return `${v} ${NAMES[k] ?? k}`;
    })
    .join(", ");
  if (!text && e.badges && e.badges.length > 0) {
    return `${e.badges.length} Gold Badge${e.badges.length === 1 ? "" : "s"} (5★)`;
  }
  return text;
};

/** JSON for a <script> tag. "<" is escaped so profile text can never close the tag (XSS). */
export function jsonLdString(p: Profile, base: string): string {
  const data = { "@context": "https://schema.org", "@type": "ProfilePage",
    mainEntity: { "@type": "Person", name: p.name, jobTitle: p.headline, url: `${base}/u/${p.username}`, sameAs: p.platforms.map((e) => e.url) } };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Plain text for screeners: no layout, every claim has label, source and date. */
export function atsText(p: Profile, base: string): string {
  const lines = [`${p.name}`, p.headline, `Profile: ${base}/u/${p.username}`, "", "TECHNICAL PROFILES"];
  for (const e of p.platforms) {
    const m = describeMetrics(e);
    lines.push(`${e.platform}: ${m ? m + " " : ""}[${TIER_LABEL[e.tier]}, as of ${e.fetchedAt.slice(0, 10)}] ${e.url}`);
  }
  return lines.join("\n") + "\n";
}

export function summarize(p: Profile) {
  let verifiedSolved = 0, otherSolved = 0, verifiedCount = 0;
  for (const e of p.platforms) {
    if (e.tier === "verified") verifiedCount++;
    const n = e.metrics.problemsSolved ?? 0;
    if (e.tier === "verified") verifiedSolved += n; else otherSolved += n;
  }
  return { verifiedSolved, otherSolved, verifiedCount, total: p.platforms.length };
}

/** One line a user can paste into a resume so the key proof survives even if the link is never opened. */
export function resumeLine(p: Profile, base: string): string {
  const s = summarize(p);
  const parts = [`${s.verifiedSolved} problems solved (verified)`];
  if (s.otherSolved) parts.push(`${s.otherSolved} more self-reported`);
  return `Developer Passport: ${base}/u/${p.username} · ${parts.join(", ")}`;
}
