import { describe, expect, it } from "vitest";
import { codeforces } from "../src/integrations/codeforces";
import { github } from "../src/integrations/github";
import { syncPlatform } from "../src/integrations/sync";
import type { FetchFn } from "../src/integrations/adapter";

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

describe("handle validation (SSRF/injection)", () => {
  it.each(["../etc", "a b", "x/y", "http://evil.com", "a?b=1", "ab"])("rejects %s", (h) => {
    expect(() => codeforces.parseHandle(h)).toThrow();
  });
  it("accepts a normal handle", () => expect(codeforces.parseHandle(" tourist ")).toBe("tourist"));
  it("rejects bad GitHub names", () => expect(() => github.parseHandle("-bad")).toThrow());
});

describe("codeforces adapter", () => {
  const fetchFn: FetchFn = async (url) =>
    url.includes("user.info")
      ? ok({ status: "OK", result: [{ rating: 1624, maxRating: 1700 }] })
      : ok({ status: "OK", result: [
          { verdict: "OK", problem: { contestId: 1, index: "A" } },
          { verdict: "OK", problem: { contestId: 1, index: "A" } }, // duplicate
          { verdict: "WRONG_ANSWER", problem: { contestId: 1, index: "B" } },
          { verdict: "OK", problem: { contestId: 2, index: "C" } },
          { verdict: "OK" }, // malformed row is ignored
        ] });
  it("counts distinct solved problems and ignores bad rows", async () => {
    const s = await codeforces.fetchStats("tourist", fetchFn);
    expect(s.metrics).toEqual({ problemsSolved: 2, rating: 1624, maxRating: 1700 });
  });
});

describe("syncPlatform", () => {
  const goodFetch: FetchFn = async () => ok({ public_repos: 42, followers: 318 });
  const badFetch: FetchFn = async () => ({ ok: false, status: 500, json: async () => ({}) });
  it("records provenance on success", async () => {
    const r = await syncPlatform(github, "octocat", goodFetch);
    expect(r.status).toBe("ok");
    expect(r.sourceUrl).toBe("https://github.com/octocat");
    expect(r.trustTier).toBe("verified");
  });
  it("marks previous data stale instead of dropping it", async () => {
    const prev = await syncPlatform(github, "octocat", goodFetch);
    const r = await syncPlatform(github, "octocat", badFetch, prev);
    expect(r.status).toBe("stale");
    expect(r.stats?.metrics.publicRepos).toBe(42);
  });
  it("falls back to link_only with no previous data", async () => {
    const r = await syncPlatform(github, "octocat", badFetch);
    expect(r.status).toBe("error");
    expect(r.trustTier).toBe("link_only");
  });
});
