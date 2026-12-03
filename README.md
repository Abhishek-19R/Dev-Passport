::: {align="center"}
# Developer Passport

### Your code, with receipts.

**One shareable profile for the work you do across developer
platforms.**

Bring your coding profiles and technical footprint together --- while
keeping every platform's achievements, metrics, source links, and trust
level separate.

[![Project](https://img.shields.io/badge/Project-Developer%20Passport-111827?style=for-the-badge&logo=github)](https://github.com/Abhishek-19R/Dev-Passport)
![Status](https://img.shields.io/badge/Status-Active%20Development-orange?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-App%20Router-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-blue?style=for-the-badge&logo=typescript)

[Repository](https://github.com/Abhishek-19R/Dev-Passport) ·
[Issues](https://github.com/Abhishek-19R/Dev-Passport/issues)
:::The problem
A developer's proof of work is scattered. GitHub shows repositories and
languages. Competitive programming platforms show ratings and solved
problems. Learning platforms, freelance websites, and personal
portfolios each tell another part of the story.

Developer Passport gives those profiles one home. Share one URL
where people can explore your technical footprint, with every platform
retaining its own context and source.
What it does
- One public profile: a shareable developer page at
  /u/[username].
- Separate platform sections: each platform keeps its own
  identity, profile link, metrics, and trust label.
- Platform-specific information: show relevant data such as
  repositories, stars, languages, ratings, solved problems, difficulty
  breakdowns, and skill badges when available.
- Four trust levels: distinguish verified, public unofficial data,
  self-reported information, and link-only profiles.
- Recruiter quick-scan view: a focused presentation for reviewing
  a developer's platform footprint.
- Plain-text ATS endpoint: a text representation for systems that
  consume plain text.
- Machine-readable profile: JSON output and Schema.org
  ProfilePage JSON-LD.
- Custom/link-only profiles: a platform can be represented by its
  original profile URL even when no reliable integration exists.
Trust is a feature
Developer Passport should never make a manually entered number look like
an independently verified achievement.
  Trust stamp                         Meaning
  Verified                        Account ownership is proven and the
data source meets verification
requirements.

  Public data                     Data was fetched from a public
source, but ownership is not
necessarily proven.

  Self-reported                   The developer entered the
information manually.
Link only                       The profile links to the original
platform without claiming metrics.
A successful public-data fetch is not proof that the Passport owner
controls that account. The application applies ownership checks and
trust-tier rules before displaying stronger claims.
How it works
Developer profile
       |
       v
Next.js application
       |
       +-- Authentication and dashboard actions
       |
       +-- Platform integration registry
       |      +-- GitHub adapter
       |      +-- Codeforces adapter
       |      +-- LeetCode adapter (unofficial / opt-in)
       |      +-- HackerRank adapter (experimental source)
       |
       +-- Normalized sync results
       |      +-- Metrics and source URL
       |      +-- Fetch timestamp and sync status
       |      +-- Trust tier
       |
       +-- Profile outputs
              +-- Public profile
              +-- Recruiter view
              +-- Plain-text ATS view
              +-- JSON profile
The integration layer normalizes platform responses so the profile and
storage layers do not need to understand each platform's raw API format.
External responses are treated as untrusted input.
Platform integrations
The repository contains adapters for these platforms, but their access
methods and trust limitations differ.
  Platform                Current implementation  Important limitation
  GitHub                  Public GitHub REST API; Public data fetching
public repository,      alone does not prove
follower, star and      account ownership.
language data           

  Codeforces              Official Codeforces     Submission fetching is
API; rating and         capped, so solved
accepted-problem data   counts can be partial.

  LeetCode                Community-used GraphQL  Unofficial, may change
endpoint                or be blocked, and
disabled unless
explicitly enabled.
HackerRank              Badge endpoint adapter  Not documented as an
exists in code          official public API;
availability and
permitted use need
validation.
See [integrations.md](docs/integrations.md) and
[ARCHITECTURE.md](ARCHITECTURE.md) for implementation details and
limitations. An adapter existing in code does not mean the integration
is production-guaranteed.
Public profile outputs
For a profile named your-handle:

  Route                             Purpose
  /u/your-handle                  Server-rendered public Passport
/u/your-handle?view=recruiter   Recruiter quick-scan presentation
/u/your-handle/ats              Plain-text screener/ATS representation
/u/your-handle/profile.json     Machine-readable profile JSON

Public pages include semantic HTML and Schema.org JSON-LD. The project
does not guarantee that a particular ATS, search engine, or AI system
will discover or interpret a profile.

The built-in sample at /u/asha-rao is illustrative demo content,
not a real developer account or proof that its displayed metrics were
fetched live.
Tech stack
  Area                                Technology
  Web framework                       Next.js App Router

  UI                                  React

  Language                            TypeScript

  Authentication                      Auth.js (NextAuth v5 beta)

  Tests                               Vitest

  Development persistence             Local JSON store

  Database direction                  PostgreSQL schema/migration
included; production persistence is
not yet wired in the current
architecture
Integrations                        Platform-specific TypeScript
adapters
Run locally
Prerequisites
- Node.js >= 22 (as declared in package.json)
- npm
- Git
1. Clone the repository
git clone https://github.com/Abhishek-19R/Dev-Passport.git
cd Dev-Passport
2. Install dependencies
npm install
3. Configure environment variables
Windows PowerShell:
Copy-Item .env.example .env
macOS / Linux:
cp .env.example .env
Set the application URL and Auth.js values in .env:
NEXT_PUBLIC_APP_URL=http://localhost:3000
SITE_URL=http://localhost:3000
AUTH_SECRET=your-generated-secret
AUTH_GOOGLE_ID=your-google-client-id
AUTH_GOOGLE_SECRET=your-google-client-secret
ENABLE_DEV_LOGIN=true
Generate an Auth.js secret with:
npx auth secret
For local-only testing, ENABLE_DEV_LOGIN=true enables development
Credentials sign-in. It is disabled when NODE_ENV=production. To use
Google sign-in, configure OAuth credentials and the appropriate callback
URL for your local Auth.js setup.

Optional platform flags are documented in .env.example:
ENABLE_GITHUB=true
ENABLE_CODEFORCES=true
ENABLE_LEETCODE=false
ENABLE_HACKERRANK=true
LeetCode is opt-in because its current adapter uses an unofficial
endpoint. Keep secrets in .env; never commit them.
4. Start the development server
npm run dev
Open http://localhost:3000 and explore the illustrative sample at
http://localhost:3000/u/asha-rao.
5. Run tests and checks
npm test
npm run typecheck
npm run build
Project structure
.
├── app/
│   ├── dashboard/          # Dashboard and profile actions
│   ├── login/              # Sign-in experience
│   ├── u/[username]/       # Public profile and machine-readable routes
│   └── components/         # Shared UI components
├── db/
│   └── migrations/         # PostgreSQL schema migration
├── docs/                   # Integration notes
├── src/
│   ├── domain/             # Platform-neutral domain types
│   ├── integrations/       # Adapters, sync and trust logic
│   ├── profile/            # Demo data, loading and render helpers
│   ├── store/              # Local development persistence
│   └── lib/                # Shared utilities
├── tests/                  # Vitest tests
├── auth.ts                 # Auth.js configuration
├── ARCHITECTURE.md         # Architecture, decisions and known gaps
└── README.md
Current project status
Developer Passport is an active prototype. The repository contains the
public profile experience, dashboard flow, integration adapter
structure, trust-tier model, and machine-readable profile outputs.

The architecture document records important gaps:
- The current JSON development store is for a single local process; it
  is not suitable as production multi-user persistence.
- PostgreSQL schema exists, but production persistence is not yet
  wired into the application.
- Ownership verification is incomplete; fetched data is capped below
  verified until proof is implemented.
- LeetCode uses an unofficial endpoint and is disabled by default.
- HackerRank's data source and permitted use need further validation.
- Automated coverage does not yet include full end-to-end
  authentication, rendered public-page accessibility, or every route
  handler.
- Durable rate limiting and additional production security controls
  remain necessary.
See [ARCHITECTURE.md](ARCHITECTURE.md) for the detailed threat table,
test coverage, and roadmap.
Contributing
Contributions and feedback are welcome.
1. Read [ARCHITECTURE.md](ARCHITECTURE.md) and
   [integrations.md](docs/integrations.md) before changing core
   behavior.
2. Keep platform-specific logic inside its adapter.
3. Preserve trust-tier rules; never promote data to verified without
   actual ownership proof.
4. Treat external API responses and user-supplied handles as untrusted
   input.
5. Add tests for adapters, parsing, sync failures, stale data, and
   trust behavior.
6. Run tests, typecheck, and production build before submitting a pull
   request.
7. Never commit .env files, credentials, access tokens, or private
   user data.
For a new platform, document its source, authentication requirements,
terms and permissions, rate limits, refresh behavior, and fallback
behavior. If reliable data access is unavailable, a link-only entry is
preferable to invented metrics.
License
No LICENSE file was present in the repository root when this README
was prepared. Until a license is added, do not assume the project is
licensed for reuse or redistribution.
::: {align="center"}
**Your developer journey, with the source attached.**

One profile. Every platform. No made-up proof.
:::
