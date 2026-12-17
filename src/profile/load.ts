import { getUserByUsername, listPublicUserRecords, type UserRecord } from "../store/store";
import { allUsernames, getProfile, type Profile, type DifficultyBreakdown } from "./demo";

export function toProfile(u: UserRecord): Profile {
  return {
    username: u.username,
    name: u.name,
    headline: u.headline || "Full-stack Software Engineer",
    bio: u.bio || undefined,
    location: u.location || undefined,
    availability: u.availability,
    platforms: Object.values(u.connections).map((c) => {
      const metrics = c.result.stats?.metrics ?? {};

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

      // Keep only genuine custom highlights (avoid duplicating metrics/difficulty/languages already shown on cards)
      const languages = c.languages || c.result.stats?.languages;
      const badges = c.badges || c.result.stats?.badges;
      const highlights: string[] = c.highlights ? [...c.highlights] : [];

      return {
        platform: c.displayName,
        handle: c.handle,
        url: c.result.sourceUrl,
        tier: c.result.trustTier,
        ownerVerified: c.result.ownerVerified,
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

/** Lists all public profiles (illustrative demo + opted-in users) with no internal ids. */
export async function listPublicProfiles(): Promise<Profile[]> {
  const demos = allUsernames()
    .map((u) => getProfile(u))
    .filter((p): p is Profile => p !== null);
  const users = (await listPublicUserRecords()).map(toProfile);
  return [...demos, ...users];
}
