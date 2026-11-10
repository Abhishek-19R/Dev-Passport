import { getUserByUsername, type UserRecord } from "../store/store";
import { getProfile, type Profile, type DifficultyBreakdown } from "./demo";

export function toProfile(u: UserRecord): Profile {
  return {
    username: u.username,
    name: u.name,
    headline: u.headline || "Full-stack Software Engineer",
    platforms: Object.values(u.connections).map((c) => {
      const metrics = c.result.stats?.metrics ?? {};
      const lower = c.displayName.toLowerCase();

      // Automatically construct difficultyBreakdown if easy/medium/hard exist
      let difficultyBreakdown: DifficultyBreakdown | undefined;
      if (
        metrics.easySolved !== undefined ||
        metrics.mediumSolved !== undefined ||
        metrics.hardSolved !== undefined
      ) {
        difficultyBreakdown = {
          easy: metrics.easySolved ?? 0,
          medium: metrics.mediumSolved ?? 0,
          hard: metrics.hardSolved ?? 0,
        };
      }

      // Automatically construct highlights for real platforms
      const languages = c.languages || c.result.stats?.languages;
      const badges = c.badges || c.result.stats?.badges;
      const highlights: string[] = c.highlights ? [...c.highlights] : [];

      if (lower.includes("github")) {
        if (metrics.publicRepos !== undefined) highlights.push(`${metrics.publicRepos} Public Repositories`);
        if (metrics.followers !== undefined) highlights.push(`${metrics.followers} Followers`);
        if (metrics.stars !== undefined && metrics.stars > 0) highlights.push(`${metrics.stars} Total Stars`);
      } else if (lower.includes("leetcode")) {
        if (difficultyBreakdown && difficultyBreakdown.hard > 0) {
          highlights.push(`${difficultyBreakdown.hard} Hard algorithms solved`);
        }
        if (metrics.problemsSolved !== undefined) {
          highlights.push(`${metrics.problemsSolved} total problems accepted`);
        }
      } else if (lower.includes("codeforces")) {
        if (metrics.rating !== undefined) highlights.push(`Current Rating: ${metrics.rating}`);
        if (metrics.maxRating !== undefined) highlights.push(`Max Rating: ${metrics.maxRating}`);
        if (metrics.problemsSolved !== undefined) highlights.push(`${metrics.problemsSolved} problems solved`);
      } else if (lower.includes("hackerrank")) {
        if (badges && badges.length > 0) {
          for (const b of badges) {
            highlights.push(`5★ Gold Badge: ${b.name}`);
          }
        }
      }

      if (languages && languages.length > 0 && !highlights.some((h) => h.startsWith("Top Language:"))) {
        const top = languages[0];
        highlights.unshift(`Top Language: ${top.name}${top.solved ? ` (${top.solved} solved)` : ""}`);
      }

      return {
        platform: c.displayName,
        handle: c.handle,
        url: c.result.sourceUrl,
        tier: c.result.trustTier,
        metrics,
        fetchedAt: c.result.fetchedAt,
        difficultyBreakdown,
        languages,
        badges,
        highlights: highlights.length > 0 ? highlights : undefined,
      };
    }),
  };
}

/** Public lookup: private profiles behave exactly like missing ones. */
export async function loadProfile(username: string): Promise<Profile | null> {
  const demo = getProfile(username);
  if (demo) return demo;
  const u = await getUserByUsername(username);
  return u?.isPublic ? toProfile(u) : null;
}
