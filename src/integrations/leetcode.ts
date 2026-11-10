import { AdapterError, type PlatformAdapter } from "./adapter";

// UNOFFICIAL: LeetCode documents no public API. This is the GraphQL endpoint that community projects use.
// It can change or be blocked at any time, so this adapter is OFF unless ENABLE_LEETCODE=true.
const ENDPOINT = "https://leetcode.com/graphql"; // fixed host (SSRF-safe)
const HANDLE_RE = /^[A-Za-z0-9_-]{2,40}$/; // assumption: confirm against real usernames
const QUERY = `query getUserProfile($username: String!) { matchedUser(username: $username) { profile { realName ranking } submitStatsGlobal { acSubmissionNum { difficulty count } } languageProblemCount { languageName problemsSolved } } }`;
const KEYS: Record<string, string> = { All: "problemsSolved", Easy: "easySolved", Medium: "mediumSolved", Hard: "hardSolved" };

interface LcResponse {
  data?: {
    matchedUser?: null | {
      profile?: { realName?: unknown; ranking?: unknown };
      submitStatsGlobal?: { acSubmissionNum?: unknown };
      languageProblemCount?: Array<{ languageName?: unknown; problemsSolved?: unknown }>;
    };
  };
}

export const leetcode: PlatformAdapter = {
  id: "leetcode",
  displayName: "LeetCode",
  maxTrustTier: "public_unofficial",
  isEnabled: (env) => env.ENABLE_LEETCODE === "true",
  parseHandle(raw) {
    const h = raw.trim();
    if (!HANDLE_RE.test(h)) throw new AdapterError("Invalid LeetCode username");
    return h;
  },
  profileUrl: (h) => `https://leetcode.com/u/${encodeURIComponent(h)}/`,
  async fetchStats(handle, fetchFn, signal) {
    const res = await fetchFn(ENDPOINT, {
      method: "POST", signal, headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: QUERY, variables: { username: handle } }),
    });
    if (!res.ok) throw new AdapterError(`LeetCode responded ${res.status}`);
    const user = ((await res.json()) as LcResponse).data?.matchedUser;
    if (!user) throw new AdapterError("LeetCode user not found");
    const rows = user.submitStatsGlobal?.acSubmissionNum;
    if (!Array.isArray(rows)) throw new AdapterError("LeetCode response shape changed");

    const metrics: Record<string, number> = {};
    for (const r of rows) { // untrusted: accept only known keys and sane integers
      const key = KEYS[(r as { difficulty?: string })?.difficulty ?? ""];
      const n = (r as { count?: unknown })?.count;
      if (key && typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 100000) metrics[key] = n;
    }
    if (metrics.problemsSolved === undefined) throw new AdapterError("LeetCode total missing");
    const name = user.profile?.realName;

    // Parse real language problem counts if available
    const rawLangs = user.languageProblemCount;
    const languages: { name: string; solved: number }[] = [];
    if (Array.isArray(rawLangs)) {
      for (const item of rawLangs) {
        if (
          typeof item?.languageName === "string" &&
          typeof item?.problemsSolved === "number" &&
          item.problemsSolved > 0 &&
          item.problemsSolved <= 100000
        ) {
          languages.push({
            name: item.languageName.slice(0, 30),
            solved: item.problemsSolved,
          });
        }
      }
      languages.sort((a, b) => b.solved - a.solved);
    }

    return {
      metrics,
      partial: false,
      ownerHint: typeof name === "string" ? name.slice(0, 100) : undefined,
      languages: languages.length > 0 ? languages : undefined,
    };
  },
};
