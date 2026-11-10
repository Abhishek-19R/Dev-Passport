# Developer Passport

A developer identity and proof-of-work platform. Developers sign in, add their coding platforms, and get one public profile where every number shows its **source**, its **sync date** and a **trust label**. The profile is readable by people (rich UI) and by machines (server-rendered HTML, JSON-LD, plain-text screener view, JSON).

> Status: **early MVP / local testing build.** It runs and is tested, but it is not production-ready. See [What is not done](#what-is-not-done).

## Quick start (Windows PowerShell)

Requires **Node.js 22 or newer** (built and tested with Node 22; the author runs Node 24.18.0 / npm 12.0.1).

```powershell
cd C:\Projects\developer-passport
npm install
npx auth secret             # writes AUTH_SECRET into .env.local
```

Add this line to `.env.local` for local testing without Google:

```
ENABLE_DEV_LOGIN=true
```

```powershell
npm run dev                 # http://localhost:3000
npm test                    # 27 tests
npm run typecheck
```

Then open `http://localhost:3000/login` and use **Dev sign in** with any email.

### Google login (optional)

1. Google Cloud Console: create a project, then APIs and Services, OAuth consent screen (External). Add your own Google account as a test user.
2. Credentials, Create credentials, OAuth client ID, Web application. Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
3. Put the values in `.env.local`:
   ```
   AUTH_GOOGLE_ID=...
   AUTH_GOOGLE_SECRET=...
   ```
4. Restart `npm run dev`.

Setup was based on blog and skill pages that describe Auth.js v5 (`next-auth@beta`), not verified against the official docs. If it errors, check https://authjs.dev.

### Try a platform adapter from the command line

```powershell
npx tsx scripts/try.ts codeforces tourist
npx tsx scripts/try.ts leetcode SOME_PUBLIC_USERNAME
npx tsx scripts/try.ts leetcode YOUR_USERNAME dp-0123456789   # also tests the ownership-code check
```

`npx` downloads `tsx` on first use.

## What you can do today

1. Sign in (dev login or Google) and open `/dashboard`.
2. Add a platform: GitHub and Codeforces (live fetch), LeetCode (live fetch, needs `ENABLE_LEETCODE=true`), HackerRank (you type the solved count).
3. Tick **Make my profile public**, then open `/u/<your-username>`.
4. Open `/u/<your-username>/ats` for the plain-text screener view.

A built-in demo profile lives at `/u/asha-rao` (the name is reserved).

## Routes

| Route | Purpose |
|---|---|
| `/` | Landing page |
| `/login` | Google login, plus dev login when enabled |
| `/dashboard` | Signed-in only: publish toggle, add/remove platforms |
| `/u/[username]` | Public profile (server-rendered, JSON-LD, canonical URL) |
| `/u/[username]/ats` | Plain text for resume screeners and AI agents |
| `/u/[username]/profile.json` | JSON version |
| `/robots.txt`, `/sitemap.xml` | Crawler support (sitemap lists only the demo profile for now) |

Private profiles return 404, identical to profiles that do not exist.

## Trust labels

Every stat carries one of four labels. This is the core product idea.

| Tier | Meaning |
|---|---|
| `verified` | Official API or login, and ownership of the account proven |
| `public_unofficial` | Public data from an unofficial source |
| `self_reported` | Typed by the user, or fetched for a handle whose ownership is not proven |
| `link_only` | We only link to the original profile |

**Current behavior:** no ownership proof is wired into the dashboard yet, so every added platform is capped at `self_reported` (`src/integrations/trust.ts`). `verified` appears only in demo data.

## Platform status

| Platform | Source | Status |
|---|---|---|
| GitHub | Official REST API (`api.github.com/users/{name}`) | Adapter done. Ownership proof needs GitHub login (deferred) |
| Codeforces | Official API (`user.info`, `user.status`) | Adapter done. Ownership proof not built |
| LeetCode | **Unofficial** GraphQL at `https://leetcode.com/graphql` | Adapter done, **off by default** (`ENABLE_LEETCODE=true`). Ownership via a one-time code in the display name (assumption, untested) |
| HackerRank | No confirmed source for solved counts | Self-reported only |
| Kaggle, CodeChef, freelancing sites | Not researched | Not started |

Details and caveats: `docs/integrations.md`. Read each platform's terms before enabling anything unofficial in production. No rate limits or usage terms were found for LeetCode or HackerRank.

## Environment variables

See `.env.example`.

| Variable | Purpose |
|---|---|
| `AUTH_SECRET` | Required. Generate with `npx auth secret` |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google login |
| `ENABLE_DEV_LOGIN` | `true` enables dev login. Ignored when `NODE_ENV=production` |
| `ENABLE_GITHUB`, `ENABLE_CODEFORCES` | Kill switches (default on) |
| `ENABLE_LEETCODE` | Default off. Must be `true` to enable |
| `SITE_URL` | Base URL used in canonical links, JSON-LD and sitemap |
| `DP_STORE_PATH` | Optional path for the dev JSON store |
| `DATABASE_URL`, `GITHUB_CLIENT_*`, `TOKEN_ENCRYPTION_KEY` | Reserved for the Postgres and GitHub OAuth work, not used yet |

Never commit `.env` or `.env.local`.

## Project layout

```
app/                  Next.js App Router: pages, route handlers, server actions
auth.ts               Auth.js config (Google, gated dev login, session helper)
src/domain/           Core types: TrustTier, SyncResult, PlatformStats
src/integrations/     Platform adapters, registry, sync, ownership, rate limiter, trust cap
src/profile/          Profile model, demo data, rendering helpers, profile loading
src/store/            DEV-ONLY JSON store (replace with Postgres)
db/migrations/        0001_init.sql (Postgres schema, not wired in yet)
scripts/try.ts        CLI to test an adapter against a real username
tests/                Vitest tests
docs/integrations.md  Per-platform research notes
ARCHITECTURE.md       Design decisions and data flow
```

## Tech stack

Next.js (App Router) + React, TypeScript 7, Auth.js v5 (`next-auth@beta`), Vitest 5. Planned: Postgres.

## What is not done

Priority order for whoever continues:

1. **Ownership verification**, so `verified` can be earned: LeetCode code check wired to the dashboard, Codeforces (display-name code, same idea), GitHub login.
2. **Postgres** replacing `src/store/store.ts` (schema is in `db/migrations/0001_init.sql`). Add a migration runner and a repository interface.
3. **Re-sync**: refresh button, scheduled background sync, stale-data display on profiles.
4. **Security hardening**: CSP and security headers, durable rate limiting (current limiter is in memory), audit log, account deletion, a reviewed threat model.
5. **PDF export** (plain-text PDF, one column, full printed URLs) and a "screener view" checker tool.
6. **Profile editing** (headline, bio, projects, skills, experience) and per-platform visibility control.
7. **More platforms**: Kaggle, CodeChef, freelancing profile links.
8. **Spec documents** that were planned but not written: PRD, Architecture Decision Record, full integration research, AI/ATS accessibility specification, security threat model.
9. Automated tests for the SSR and structured-data properties of public pages (currently only unit tests on the rendering helpers).

## Known assumptions and unverified items

- Handle regexes for LeetCode and HackerRank are guesses.
- LeetCode display name being publicly queryable (needed for the ownership check) is unconfirmed.
- Codeforces API rate limits and terms were not checked.
- Not tested on Node 24 / npm 12 in the build environment (tested on Node 22).
- Auth.js setup came from secondary sources.

## Product principles (condensed from the original brief)

- Verification and evidence are central: record source, verification state and sync time for every stat.
- Prefer official APIs and OAuth. Never request or store third-party passwords.
- Platform integrations go through the adapter interface, never tied to the core model.
- Imported external data is untrusted: validate, sanitize, rate-limit, authorize.
- Public profiles must be human-friendly and machine-readable. Never claim an ATS or AI tool will definitely read a page.
- Users control what is public. Never expose tokens, internal IDs or private data.
- No opaque or discriminatory candidate rankings.
- Do not weaken security or tests to make a feature pass. Do not guess about platform policies. Research and say what is uncertain.

## Continuing with an AI assistant

Paste `README.md` and `ARCHITECTURE.md` first, then ask for one item from the list above. Suggested opener:

> Read README.md and ARCHITECTURE.md. Follow the product principles. Implement item 1 (ownership verification for LeetCode) incrementally: state assumptions, write tests, and do not label anything `verified` unless ownership is proven.