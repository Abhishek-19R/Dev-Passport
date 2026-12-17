import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { getOrCreateUser, saveConnection, setPublic, updateProfileSettings } from "../src/store/store";
import { listPublicProfiles, loadProfile } from "../src/profile/load";
import { withoutOwnershipProof } from "../src/integrations/trust";
import { getBaseUrl } from "../src/lib/url";

beforeEach(() => { process.env.DP_STORE_PATH = path.join(mkdtempSync(path.join(tmpdir(), "dp-")), "s.json"); });
afterEach(() => { delete process.env.DP_STORE_PATH; });

describe("store and privacy", () => {
  it("creates unique usernames and avoids demo names", async () => {
    const a = await getOrCreateUser("google:1", "Asha Rao", "a@x.com");
    const b = await getOrCreateUser("google:2", "Asha Rao", "b@x.com");
    expect(a.username).toBe("asha-rao-2"); // "asha-rao" is reserved by the demo profile
    expect(b.username).toBe("asha-rao-3");
    expect((await getOrCreateUser("google:1", "x", "x@x.com")).username).toBe("asha-rao-2");
  });
  it("hides private profiles and shows public ones without internal ids", async () => {
    const u = await getOrCreateUser("google:9", "Ravi K", "r@x.com");
    await saveConnection(u.id, "github", { displayName: "GitHub", handle: "octocat", result: { status: "ok", stats: { metrics: { followers: 3 }, partial: false }, sourceUrl: "https://github.com/octocat", fetchedAt: "2026-11-05T00:00:00Z", trustTier: "self_reported" } });
    expect(await loadProfile("ravi-k")).toBeNull();
    await setPublic(u.id, true);
    const p = await loadProfile("ravi-k");
    expect(p?.platforms[0].platform).toBe("GitHub");
    expect(JSON.stringify(p)).not.toContain("google:9");
  });
  it("never keeps verified without ownership proof", () => {
    const r = { status: "ok" as const, stats: null, sourceUrl: "u", fetchedAt: "t", trustTier: "verified" as const };
    expect(withoutOwnershipProof(r).trustTier).toBe("public_unofficial");
    expect(withoutOwnershipProof({ ...r, trustTier: "self_reported" }).trustTier).toBe("self_reported");
    expect(withoutOwnershipProof({ ...r, trustTier: "link_only" }).trustTier).toBe("link_only");
  });
  it("validates custom usernames, updates bio/availability, and lists public profiles", async () => {
    const u = await getOrCreateUser("google:10", "Dev One", "d1@x.com");
    const reserved = await updateProfileSettings(u.id, { username: "asha-rao" });
    expect(reserved.ok).toBe(false);
    const updated = await updateProfileSettings(u.id, {
      username: "dev-one-custom",
      headline: "Backend Engineer",
      bio: "Go & Postgres",
      location: "Remote",
      availability: "selective",
    });
    expect(updated).toMatchObject({ ok: true, username: "dev-one-custom" });
    await setPublic(u.id, true);
    const pub = await listPublicProfiles();
    expect(pub.some((p) => p.username === "dev-one-custom" && p.availability === "selective")).toBe(true);
  });
  it("derives base url from request headers when env is unset", () => {
    const prevApp = process.env.NEXT_PUBLIC_APP_URL;
    const prevSite = process.env.SITE_URL;
    delete process.env.NEXT_PUBLIC_APP_URL;
    delete process.env.SITE_URL;
    const fakeHeaders = { get: (k: string) => (k === "host" ? "passport.example.com" : k === "x-forwarded-proto" ? "https" : null) };
    expect(getBaseUrl(fakeHeaders)).toBe("https://passport.example.com");
    if (prevApp) process.env.NEXT_PUBLIC_APP_URL = prevApp;
    if (prevSite) process.env.SITE_URL = prevSite;
  });
});
