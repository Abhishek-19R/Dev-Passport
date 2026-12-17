import { AdapterError, type PlatformAdapter } from "./adapter";

const HANDLE_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37})$/;
interface GhUser { public_repos?: number; followers?: number; following?: number; bio?: string | null; name?: string | null }

export const github: PlatformAdapter = {
  id: "github",
  displayName: "GitHub",
  maxTrustTier: "verified", // ownership comes from GitHub OAuth login, not from this call
  isEnabled: (env) => env.ENABLE_GITHUB !== "false",
  parseHandle(raw) {
    const h = raw.trim();
    if (!HANDLE_RE.test(h)) throw new AdapterError("Invalid GitHub username");
    return h;
  },
  profileUrl: (h) => `https://github.com/${encodeURIComponent(h)}`,
  async fetchStats(handle, fetchFn, signal) {
    const res = await fetchFn(`https://api.github.com/users/${encodeURIComponent(handle)}`, {
      signal, headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) throw new AdapterError(`GitHub API error ${res.status}`);
    const u = (await res.json()) as GhUser;
    const metrics: Record<string, number> = {};
    if (Number.isFinite(u.public_repos)) metrics.publicRepos = u.public_repos as number;
    if (Number.isFinite(u.followers)) metrics.followers = u.followers as number;

    // Fetch public repos to calculate top languages & star count
    let languages: { name: string; percentage: number }[] | undefined;
    try {
      const reposRes = await fetchFn(
        `https://api.github.com/users/${encodeURIComponent(handle)}/repos?per_page=100&sort=pushed`,
        { signal, headers: { Accept: "application/vnd.github+json" } }
      );
      if (reposRes.ok) {
        const repos = (await reposRes.json()) as Array<{ language?: string; stargazers_count?: number }>;
        if (Array.isArray(repos)) {
          let totalStars = 0;
          const langCounts: Record<string, number> = {};
          let totalWithLang = 0;
          for (const r of repos) {
            if (typeof r.stargazers_count === "number" && r.stargazers_count > 0) {
              totalStars += r.stargazers_count;
            }
            if (typeof r.language === "string" && r.language.trim()) {
              const lang = r.language.trim();
              langCounts[lang] = (langCounts[lang] || 0) + 1;
              totalWithLang++;
            }
          }
          if (totalStars > 0) metrics.stars = totalStars;
          if (totalWithLang > 0) {
            languages = Object.entries(langCounts)
              .map(([name, count]) => ({
                name,
                percentage: Math.round((count / totalWithLang) * 100),
              }))
              .sort((a, b) => (b.percentage ?? 0) - (a.percentage ?? 0))
              .slice(0, 5);
          }
        }
      }
    } catch {
      // Non-fatal if repos endpoint fails or is not mocked in tests
    }

    const hintParts = [u.name, u.bio].filter((x): x is string => typeof x === "string" && x.trim().length > 0);
    const ownerHint = hintParts.length > 0 ? hintParts.join(" · ").slice(0, 200) : undefined;

    return { metrics, partial: false, languages, ownerHint };
  },
};
