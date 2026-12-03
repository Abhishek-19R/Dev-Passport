import { describe, expect, it } from "vitest";
import { getProfile } from "../src/profile/demo";
import { atsText, jsonLdString } from "../src/profile/render";

const p = getProfile("asha-rao")!;
describe("screener output", () => {
  it("states label, date and source URL for every claim", () => {
    const t = atsText(p, "https://dp.test");
    expect(t).toContain("LeetCode: 380 problems solved [Self-reported, as of 2026-10-28] https://leetcode.com/u/asha-rao");
    expect(t).toContain("Profile: https://dp.test/u/asha-rao");
  });
  it("JSON-LD lists sameAs links and cannot break out of a script tag", () => {
    const evil = { ...p, name: "</script><script>alert(1)</script>" };
    const s = jsonLdString(evil, "https://dp.test");
    expect(s).not.toContain("</script>");
    expect(JSON.parse(jsonLdString(p, "https://dp.test")).mainEntity.sameAs).toContain("https://github.com/asharao-dev");
  });
});

import { resumeLine, summarize } from "../src/profile/render";
describe("summary and resume line", () => {
  it("keeps verified and self-reported counts separate", () => {
    expect(summarize(p)).toMatchObject({ verifiedSolved: 412, otherSolved: 380, verifiedCount: 2, total: 4 });
  });
  it("writes a one-line resume proof with the URL", () => {
    expect(resumeLine(p, "https://dp.test")).toBe("Developer Passport: https://dp.test/u/asha-rao · 412 problems solved (verified), 380 more self-reported");
  });
});
