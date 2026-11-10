import type { PlatformAdapter } from "./adapter";
import { codeforces } from "./codeforces";
import { github } from "./github";
import { hackerrank } from "./hackerrank";
import { leetcode } from "./leetcode";

// Add a platform = add one file and one line here. The core model does not change.
// LeetCode is unofficial and flag-gated. HackerRank is self-reported only.
const ALL: PlatformAdapter[] = [github, codeforces, leetcode, hackerrank];

export function enabledAdapters(env: Record<string, string | undefined>): PlatformAdapter[] {
  return ALL.filter((a) => a.isEnabled(env));
}
export function getAdapter(id: string, env: Record<string, string | undefined>): PlatformAdapter | undefined {
  return enabledAdapters(env).find((a) => a.id === id);
}
