# Integrations

## LeetCode (unofficial, off by default)
- Official API: none found. Community projects POST GraphQL to `https://leetcode.com/graphql`.
- Auth: none (public profile data). No scopes. Rate limits and terms: not found, so unknown. Read LeetCode's terms before enabling in production.
- Data: total and per-difficulty solved counts (`submitStatsGlobal.acSubmissionNum`), display name.
- Verification: temporary one-time code (`dp-xxxxxxxxxx`) placed in the profile display name, checked via `ownerHint`. Assumes the name is publicly queryable, which the adapter confirms on first sync.
- Trust tier: `public_unofficial`, never `verified`.
- Failure: previous data is kept and marked stale. Flag `ENABLE_LEETCODE=false` is the kill switch.
- Tests: `tests/unofficial.test.ts`.

## HackerRank (self-reported)
- Official API: none found for solved counts. Community clients expose a few public profile fields (level, event count), not totals.
- Trust tier: `self_reported`. Profile link `https://www.hackerrank.com/profile/NAME`.
- Revisit if a reliable, permitted source is confirmed.
