import { describe, expect, it } from "vitest";
import { getProfile } from "../src/profile/demo";
import { extractJobSignals } from "../src/jobs/match";

const p = getProfile("asha-rao")!;

describe("job signal extraction", () => {
  it("extracts languages, role, and freelance signal from a profile", () => {
    const signals = extractJobSignals(p);
    expect(signals.skills).toContain("C++");
    expect(signals.skills).toContain("Go");
    expect(signals.skills).toContain("TypeScript");
    expect(signals.hasFreelance).toBe(true);
  });
});
