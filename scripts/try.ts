// Usage: npx tsx scripts/try.ts <platform> <username> [ownership-code]
// Example: npx tsx scripts/try.ts leetcode some_username
import { getAdapter } from "../src/integrations/registry";
import { syncPlatform } from "../src/integrations/sync";
import { checkOwnership } from "../src/integrations/ownership";
import type { FetchFn } from "../src/integrations/adapter";

const [platform, rawHandle, code] = process.argv.slice(2);
if (!platform || !rawHandle) { console.error("Usage: npx tsx scripts/try.ts <platform> <username> [code]"); process.exit(1); }

const env = { ...process.env, ENABLE_LEETCODE: "true" }; // this script is for testing, so allow LeetCode
const adapter = getAdapter(platform, env);
if (!adapter) { console.error(`Unknown or disabled platform: ${platform}`); process.exit(1); }

try {
  const handle = adapter.parseHandle(rawHandle);
  const result = await syncPlatform(adapter, handle, fetch as unknown as FetchFn);
  console.log(JSON.stringify(result, null, 2));
  if (code) console.log("Ownership code found:", checkOwnership(result.stats?.ownerHint, code));
} catch (e) {
  console.error("Rejected:", e instanceof Error ? e.message : e);
  process.exit(1);
}
