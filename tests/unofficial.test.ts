import { describe, expect, it } from "vitest";
import type { FetchFn } from "../src/integrations/adapter";
import { leetcode } from "../src/integrations/leetcode";
import { hackerrank } from "../src/integrations/hackerrank";
import { selfReported } from "../src/integrations/selfreported";
import { checkOwnership, newChallenge } from "../src/integrations/ownership";
import { createLimiter } from "../src/integrations/ratelimit";
import { enabledAdapters } from "../src/integrations/registry";
import { syncPlatform } from "../src/integrations/sync";

const reply = (body: unknown, ok = true): ReturnType<FetchFn> => Promise.resolve({ ok, status: ok ? 200 : 503, json: async () => body });
const good = { data: { matchedUser: { profile: { realName: "Asha dp-0123456789" }, submitStatsGlobal: { acSubmissionNum: [
  { difficulty: "All", count: 380 }, { difficulty: "Easy", count: 200 }, { difficulty: "Medium", count: 150 }, { difficulty: "Hard", count: 30 }, { difficulty: "Evil", count: 5 }] } } } };

describe("leetcode adapter", () => {
  it("is off unless explicitly enabled", () => {
    expect(enabledAdapters({}).some((a) => a.id === "leetcode")).toBe(false);
    expect(enabledAdapters({ ENABLE_LEETCODE: "true" }).some((a) => a.id === "leetcode")).toBe(true);
  });
  it("posts to the fixed host and parses counts", async () => {
    let seen = { url: "", body: "" };
    const f: FetchFn = (url, init) => { seen = { url, body: init?.body ?? "" }; return reply(good); };
    const s = await leetcode.fetchStats("asha-rao", f);
    expect(seen.url).toBe("https://leetcode.com/graphql");
    expect(JSON.parse(seen.body).variables).toEqual({ username: "asha-rao" });
    expect(s.metrics).toEqual({ problemsSolved: 380, easySolved: 200, mediumSolved: 150, hardSolved: 30 });
  });
  it("rejects bad handles, missing users and changed shapes", async () => {
    expect(() => leetcode.parseHandle("a/../b")).toThrow();
    await expect(leetcode.fetchStats("nobody", () => reply({ data: { matchedUser: null } }))).rejects.toThrow("not found");
    await expect(leetcode.fetchStats("asha", () => reply({ data: { matchedUser: {} } }))).rejects.toThrow("shape");
  });
  it("ignores absurd numbers from the source", async () => {
    const bad = { data: { matchedUser: { submitStatsGlobal: { acSubmissionNum: [{ difficulty: "All", count: 1e9 }] } } } };
    await expect(leetcode.fetchStats("asha", () => reply(bad))).rejects.toThrow("total missing");
  });
  it("labels synced data public_unofficial and degrades on failure", async () => {
    const ok = await syncPlatform(leetcode, "asha-rao", () => reply(good));
    expect(ok.trustTier).toBe("public_unofficial");
    const stale = await syncPlatform(leetcode, "asha-rao", () => reply({}, false), ok);
    expect(stale.status).toBe("stale");
  });
});

describe("ownership, limiter, self-reported", () => {
  it("accepts only a matching, well-formed code", () => {
    const code = newChallenge();
    expect(checkOwnership(`Asha ${code}`, code)).toBe(true);
    expect(checkOwnership("Asha", code)).toBe(false);
    expect(checkOwnership("x", "not-a-code")).toBe(false);
  });
  it("limits call frequency per platform", () => {
    let t = 0; const ok = createLimiter(1000, () => t);
    expect(ok("leetcode")).toBe(true); expect(ok("leetcode")).toBe(false);
    expect(ok("codeforces")).toBe(true); t = 1500; expect(ok("leetcode")).toBe(true);
  });
  it("hackerrank is self-reported and validates typed input", () => {
    const r = selfReported(hackerrank, "asha_r", { problemsSolved: 120, stars: 5 });
    expect(r.trustTier).toBe("self_reported");
    expect(r.sourceUrl).toBe("https://www.hackerrank.com/profile/asha_r");
    expect(() => selfReported(hackerrank, "asha_r", { problemsSolved: -1 })).toThrow();
    expect(() => selfReported(hackerrank, "asha_r", { problemsSolved: "9" })).toThrow();
    expect(() => selfReported(hackerrank, "../x", { problemsSolved: 1 })).toThrow();
  });
});
