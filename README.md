# Developer Passport

**Your code, with receipts.** Consolidate GitHub, Codeforces, LeetCode, HackerRank, and custom portfolio or freelance profiles into one shareable link — with honest trust stamps, sync timestamps, and a dedicated plain-text ATS view.

## Why Developer Passport?

Developers build proof of work across many platforms, but resumes only have room for one link. Developer Passport gives recruiters a fast, scannable profile while keeping every metric tied to its source URL, sync date, and verification level.

---

## The 4-Tier Trust Stamp System

Developer Passport never disguises unverified or self-reported numbers as verified:

| Stamp | Meaning |
| --- | --- |
| **Verified** | Ownership proven via OAuth login or signed challenge + official API data. |
| **Public data** | Live stats fetched from a public platform API without OAuth ownership proof. |
| **Self-reported** | Entered manually by the developer. Clearly labelled, never elevated. |
| **Link only** | Direct link to an external profile (e.g. Upwork, Kaggle, portfolio) with no claimed counters. |

---

## Dual-Audience Architecture

Every public passport (`/u/[handle]`) serves both humans and automated screeners:

- **Human & Recruiter View (`/u/[handle]` & `?view=recruiter`)**: Clean editorial profile with a 10-second Recruiter Quick-Scan matrix, category filters, difficulty breakdowns, skill badges, and one-click LaTeX / Markdown / Plain Text resume snippets.
- **Plain-Text ATS View (`/u/[handle]/ats`)**: Zero-layout `text/plain` endpoint listing every platform, metric, trust tier, sync date, and source URL for Applicant Tracking Systems.
- **Machine-Readable JSON (`/u/[handle]/profile.json`)**: Structured JSON + embedded Schema.org `ProfilePage` JSON-LD.

---

## Local Setup

### Prerequisites
- Node.js `>= 22`
- npm

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` (or `.env.local`):
```bash
cp .env.example .env
```
On Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

Set `AUTH_SECRET` (e.g. `npx auth secret`) and `NEXT_PUBLIC_APP_URL` (`http://localhost:3000` locally, or your production domain when deploying). Leave `ENABLE_DEV_LOGIN=true` for instant local sign-in testing.

### 3. Run the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) (and check `/u/asha-rao` for the illustrative sample passport).

### 4. Run tests, typecheck, and production build
```bash
npm test
npm run typecheck
npm run build
```

---

## Project Structure

- `app/` — Next.js App Router pages (`/`, `/login`, `/dashboard`, `/u/[username]`, `/u/[username]/ats`, `/u/[username]/profile.json`)
- `src/integrations/` — Platform adapters (GitHub, Codeforces, LeetCode, HackerRank), SSRF-safe fetchers, and trust-tier rules
- `src/profile/` — Demo profile, database/store loader, and ATS/JSON-LD/summary renderers
- `src/store/` — Local JSON dev store (`data/dev-store.json`, gitignored)
- `db/` — Postgres schema migrations (`0001_init.sql`)
- `tests/` — Vitest unit tests
