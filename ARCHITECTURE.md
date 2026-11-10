# Architecture

This document explains how Developer Passport is built, why, and where it must change before production. Read `README.md` first for setup and status.

## 1. Goals that shape the design

1. Every public number must show **source, sync time and trust label**.
2. Public profiles must be readable by **people** and by **machines** (ATS tools, search engines, AI agents), without promising any specific tool will read them.
3. Platforms differ wildly (official APIs, unofficial endpoints, no data at all). The core must not care.
4. External data is **untrusted input**.
5. Privacy is opt-in: profiles are private until the owner publishes.

## 2. System overview

```
Browser / crawler / screener
        |
        v
Next.js app (App Router)
  pages + route handlers + server actions        <- presentation / application layer
        |                         |
        v                         v
  src/profile (render/load)   auth.ts (Auth.js)
        |
        v
  src/store  (DEV JSON file; Postgres planned)   <- persistence
        ^
        |  SyncResult (normalized)
  src/integrations/sync.ts  --->  PlatformAdapter  --->  external platform APIs
```

Layers and their folders:

| Layer | Location | Rule |
|---|---|---|
| Presentation | `app/` | Renders data. No platform-specific logic |
| Application | `app/dashboard/actions.ts`, route handlers | Authenticates, validates, calls domain and integrations |
| Domain | `src/domain/types.ts` | Platform-neutral types only |
| Integrations | `src/integrations/` | One adapter per platform. Raw responses never leave the adapter |
| Profile | `src/profile/` | Turns stored data into a public view, rendering helpers |
| Persistence | `src/store/` | Dev JSON store now. Swap behind the same functions |
| Auth | `auth.ts` | Identity only. Sessions are JWT |

## 3. Core domain model

```ts
type TrustTier = "verified" | "public_unofficial" | "self_reported" | "link_only";

interface PlatformStats { metrics: Record<string, number>; partial: boolean; ownerHint?: string }

interface SyncResult {
  status: "ok" | "stale" | "error";
  stats: PlatformStats | null;
  sourceUrl: string;     // provenance: link to the original profile
  fetchedAt: string;     // provenance: ISO 8601
  trustTier: TrustTier;
  error?: string;
}
```

Metrics are normalized keys (`problemsSolved`, `rating`, `publicRepos`, `followers`, ...). Adding a metric means adding a key and a label in `src/profile/render.ts`, not changing storage.

## 4. Integration architecture

Every platform implements `PlatformAdapter` (`src/integrations/adapter.ts`):

- `id`, `displayName`, `maxTrustTier`, `isEnabled(env)`
- `parseHandle(raw)`: validates untrusted input, throws on bad input
- `profileUrl(handle)`: the visible source link
- `fetchStats(handle, fetchFn, signal)`: returns normalized stats

Adding a platform: create one file in `src/integrations/`, register it in `registry.ts`. The core model does not change.

Supporting pieces:

- `sync.ts`: runs an adapter with a timeout (default 8 s). **Never throws.** On failure it keeps previous data and marks it `stale`; with no previous data it returns `error` and `link_only`.
- `ratelimit.ts`: minimum interval per key. In memory, per process.
- `ownership.ts`: one-time challenge codes (`dp-` + 10 hex chars) the user puts in a public profile field; `checkOwnership` matches them.
- `selfreported.ts`: validates user-typed numbers (integers, 0 to 100000, allowed keys only).
- `trust.ts`: caps any result at `self_reported` until ownership is proven.

Design choices:

- **Fixed hosts.** User input only ever lands in an encoded query value or JSON body, never in a URL host or path. This is the SSRF defense.
- **Injectable `fetchFn`** so tests never hit the network.
- **Feature flags per platform** act as kill switches. LeetCode defaults to off.

Per-platform notes: `docs/integrations.md`.

### Trust tier rules

- `maxTrustTier` is the ceiling an adapter can ever produce.
- The dashboard additionally applies `withoutOwnershipProof`, so today nothing is `verified`.
- To earn `verified`: official API **and** proven ownership (OAuth login to that platform, or a challenge code check). Unofficial sources stay `public_unofficial` even with proof.

## 5. Authentication and authorization

- Auth.js v5 (`next-auth@beta`), JWT sessions, Google provider.
- `signIn` callback only accepts Google accounts with a verified email.
- The JWT carries a stable user id: `google:<providerAccountId>` (or `dev:<email>` for dev login).
- **Dev login** (Credentials provider) exists only when `ENABLE_DEV_LOGIN=true` and `NODE_ENV !== "production"`, checked both when building providers and inside `authorize`.
- **Identity always comes from the server session** (`currentUser()` in `auth.ts`). Server actions never accept a user id from the client. This prevents IDOR on the dashboard.
- CSRF: provided by Auth.js for its endpoints and by Next.js Server Actions' origin checks. Not independently reviewed.
- Third-party OAuth tokens: **none are stored today.** Google is used for identity only. The `oauth_tokens` table in the migration is reserved for future platform tokens and must store AES-256-GCM ciphertext only.

## 6. Public profile and machine readability

Public pages are server-rendered, so crawlers that do not run JavaScript still see all content.

| Output | Where | Notes |
|---|---|---|
| Semantic HTML | `app/u/[username]/page.tsx` | `main`, `article`, `section`, `time` elements, visible source URLs |
| JSON-LD | same page | `ProfilePage` with `Person` and `sameAs` links. `<` is escaped (`\u003c`) so profile text cannot close the script tag |
| Canonical URL + robots meta | `generateMetadata` | `index, follow` only for public profiles |
| Plain-text screener view | `app/u/[username]/ats/route.ts` | One line per claim: `Platform: stats [Label, as of DATE] URL`. Deliberately unstyled |
| JSON | `app/u/[username]/profile.json/route.ts` | Same data, no internal ids |
| `robots.txt`, `sitemap.xml` | `app/robots.ts`, `app/sitemap.ts` | Sitemap lists the demo profile only (TODO) |

Resume line helper (`resumeLine`) produces a pasteable one-liner so key proof survives even if a screener never opens the link.

**Honest limitation:** many ATS tools read uploaded resume files and do not follow links. Nothing here guarantees any tool will fetch or interpret a page.

## 7. Privacy model

- Profiles are private by default (`isPublic: false`).
- `loadProfile` returns `null` for private users, so the route returns 404, indistinguishable from a missing user.
- Public output is built from `Profile` (username, name, headline, platform entries). Internal ids, tokens and emails are not part of that type.
- Demo username `asha-rao` is reserved so real users cannot collide with it.

## 8. Persistence

**Now:** `src/store/store.ts`, a JSON file (`data/dev-store.json`, git-ignored). Writes are serialized through a promise chain to avoid lost updates. Suitable for one local process only.

**Target:** Postgres. Schema is in `db/migrations/0001_init.sql`:

- `users`, `platform_connections` (with `trust_tier`, `verified_at`, `is_public`)
- `platform_snapshots` (metrics JSONB, `status`, `partial`, `source_url`, `fetched_at`, `error`), indexed on `(connection_id, fetched_at DESC)`
- `oauth_tokens` (encrypted ciphertext, scopes)

Snapshots are append-only, which preserves provenance and history. When migrating: keep the store function signatures (`getUserById`, `getUserByUsername`, `getOrCreateUser`, `setPublic`, `saveConnection`, `removeConnection`), add a migration runner, and note that the dev store keeps only the latest result per connection.

## 9. Security model (current state)

| Threat | Current mitigation | Gap |
|---|---|---|
| SSRF | Fixed hosts, strict handle regexes | Regexes for LeetCode and HackerRank are guesses |
| XSS | React escaping; JSON-LD `<` escaped | No CSP header yet |
| IDOR | User id taken from session only | No automated authorization tests beyond store tests |
| Malicious external data | Whitelisted metric keys, integer and range checks, `ownerHint` truncated | Response size limits not enforced |
| Account takeover | Google verified-email check | No rate limit on login, no audit log |
| Abuse of sync | Per-user per-platform 2 s throttle (in memory) | Not durable across restarts or multiple servers |
| Token theft | No third-party tokens stored | Encryption code not written yet |
| Recruiter privacy | Private by default | Recruiter features not built |
| Dev login in production | Disabled by `NODE_ENV` check in two places | Verify deployment sets `NODE_ENV=production` |

A formal threat model document is still to be written.

## 10. Testing

Vitest, 27 tests across:

- `tests/adapters.test.ts`: handle validation (SSRF-style inputs), Codeforces parsing, sync provenance and stale handling
- `tests/unofficial.test.ts`: LeetCode parsing and flag, ownership codes, limiter, self-reported validation
- `tests/render.test.ts`: screener text, JSON-LD escaping, summary and resume line
- `tests/store.test.ts`: unique usernames, privacy, no id leakage, trust cap

Not covered: rendered HTML structure of public pages, auth flows end to end, route handlers, accessibility. Adding tests that fetch the built pages and assert JSON-LD, canonical URL, `time` elements and visible source links is the next testing step.

## 11. Decisions log

| Decision | Reason | Revisit when |
|---|---|---|
| Next.js App Router, server rendering | Crawlers need content in the HTML | Never likely |
| Adapter interface, normalized `SyncResult` | Add platforms without touching the core | A platform needs OAuth tokens (extend the interface) |
| Four trust tiers | Honest labeling is the product's differentiator | New evidence types appear |
| LeetCode via unofficial GraphQL, off by default | Only known source; may break or violate terms | LeetCode publishes an API or objects |
| HackerRank self-reported | No confirmed source for solved counts | A reliable, permitted source is found |
| Google login first, GitHub login deferred | GitHub OAuth setup was a blocker for the author | Needed for GitHub ownership proof |
| JSON dev store | Test without database setup | Before any real users |
| Cap everything at `self_reported` | Handles are unproven; labeling must not overstate | Ownership checks ship |
| Separate plain-text `/ats` view | Screeners and agents parse plain text more reliably than styled pages | Evidence shows it is unnecessary |

## 12. Roadmap

See "What is not done" in `README.md` for the ordered list. First recommended step: wire the LeetCode ownership-code flow into the dashboard (generate code, user pastes it into their display name, sync, `checkOwnership`, then set `public_unofficial` with ownership noted), with tests, before any "verified" label is possible.