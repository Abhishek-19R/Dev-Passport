# 🪪 Developer Passport

### Your developer journey. One link. Every platform.

**A unified, shareable profile for your technical footprint.**

Showcase your GitHub, coding profiles, achievements, and developer
platforms ---\
with every platform keeping its own identity, metrics, and proof.

`<br/>`{=html}

[![Next.js](https://img.shields.io/badge/Next.js-App%20Router-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-UI-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)
[![Status](https://img.shields.io/badge/Status-Active%20Development-orange)]()

`<br/>`{=html}

[🚀 Live Demo](#-demo) · [✨ Features](#-features) · [🛠️
Setup](#️-getting-started) · [🤝 Contribute](#-contributing)
:::🌟 Why Developer Passport?
Your developer identity is scattered across multiple platforms.
- 💻 GitHub --- repositories, stars, languages
- 🧠 Coding platforms --- problem-solving history and ratings
- 🏆 Learning platforms --- badges, certificates, achievements
- 🌐 Other communities --- projects, profiles, and contributions
Developer Passport brings them together without flattening them into
one meaningless score.

Each platform gets its own section, its own data, and a link back to
the original source.
✨ Features
<table>
<tr>
<td width="50%">
👤 One public profile
A single shareable page for your developer presence.
🧩 Independent platform cards
Every website gets a separate section --- even custom platforms with
link-only profiles.
📊 Platform-specific stats
Show metrics that actually belong to that platform.
</td>
<td width="50%">
🔎 Recruiter view
A quick-scan layout for reviewing a developer's technical footprint.
🤖 ATS-friendly output
A plain-text profile endpoint for systems that consume text.
🔗 Machine-readable profile
JSON output and Schema.org profile metadata.
</td>
</tr>
</table>
🛡️ Trust, not made-up numbers
Not all profile data has the same level of proof. Developer Passport
keeps that visible.
  Trust level                         What it means
  ✅ Verified                     Account ownership has been proven.

  🌍 Public data                  Data was fetched from a public
source; ownership may not be
proven.

  ✍️ Self-reported                Information was entered by the
developer.
🔗 Link only                    A link to the original profile,
without claiming metrics.
Fetching a public profile does not automatically prove that the
Passport owner controls that account.

🔌 Platform integrations
Adapters currently exist for the following platforms:
  Platform                Data / implementation   Notes
  🐙 GitHub           Public repositories,    Public API data
followers, stars,
languages               

  🏅 Codeforces       Rating and              Official API;
accepted-problem data   submission fetch is
capped

  🧩 LeetCode         Profile statistics      Unofficial endpoint;
disabled by default
⭐ HackerRank       Badge data adapter      Source and permitted
use require further
validation
Important: An adapter in the codebase does not mean its data source
is guaranteed, officially supported, or production-ready. See
[integrations.md](docs/integrations.md).
🚀 Demo
The repository includes an illustrative sample profile:
::: {align="center"}
### 👩‍💻 Asha Rao

`/u/asha-rao`

*Demo content only --- not a real account or live-verified
achievements.*
:::
When running locally, open:
http://localhost:3000/u/asha-rao
🧭 Profile endpoints
  Route                            Description
  /u/[username]                  🌐 Public Developer Passport
/u/[username]?view=recruiter   🧑‍💼 Recruiter quick-scan view
/u/[username]/ats              📄 Plain-text ATS output
/u/[username]/profile.json     { } Machine-readable profile
🛠️ Tech stack
<p>
<img src="https://img.shields.io/badge/Next.js-black?logo=next.js" />{=html}
<img src="https://img.shields.io/badge/React-20232A?logo=react" />{=html}
<img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" />{=html}
<img src="https://img.shields.io/badge/Auth.js-purple" />{=html}
<img src="https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white" />{=html}
<img src="https://img.shields.io/badge/PostgreSQL-schema%20included-4169E1?logo=postgresql&logoColor=white" />{=html}
</p>
  Layer                     Technology
  Frontend                  Next.js App Router, React
Language                  TypeScript
Authentication            Auth.js (NextAuth v5 beta)
Testing                   Vitest
Development persistence   Local JSON store
Database direction        PostgreSQL schema/migration included
⚡ Getting started
📋 Prerequisites
- Node.js >= 22
- npm
- Git
1️⃣ Clone the repository
git clone https://github.com/Abhishek-19R/Dev-Passport.git
cd Dev-Passport
2️⃣ Install dependencies
npm install
3️⃣ Configure environment
Windows PowerShell
Copy-Item .env.example .env
macOS / Linux
cp .env.example .env
Configure the values in .env:
NEXT_PUBLIC_APP_URL=http://localhost:3000
SITE_URL=http://localhost:3000
AUTH_SECRET=your-generated-secret
AUTH_GOOGLE_ID=your-google-client-id
AUTH_GOOGLE_SECRET=your-google-client-secret
ENABLE_DEV_LOGIN=true
Generate an Auth.js secret:
npx auth secret
ENABLE_DEV_LOGIN=true enables local development Credentials sign-in.
It is disabled in production. Configure Google OAuth credentials if you
want to test Google sign-in.

Optional integration flags are documented in .env.example. LeetCode is
disabled by default because its adapter uses an unofficial endpoint.
4️⃣ Start the app
npm run dev
Open http://localhost:3000 🎉
5️⃣ Run checks
npm test
npm run typecheck
npm run build
🗂️ Project structure
Dev-Passport/
├── app/
│   ├── dashboard/       # Dashboard & profile actions
│   ├── login/           # Authentication UI
│   ├── u/[username]/    # Public profile & data endpoints
│   └── components/      # Shared UI
├── db/
│   └── migrations/      # PostgreSQL migration
├── docs/                # Integration documentation
├── src/
│   ├── domain/          # Core domain types
│   ├── integrations/    # Platform adapters & trust logic
│   ├── profile/         # Profile loading & demo data
│   ├── store/           # Local development persistence
│   └── lib/             # Shared utilities
├── tests/               # Automated tests
├── auth.ts              # Auth.js configuration
└── ARCHITECTURE.md      # Architecture & known limitations
🗺️ Roadmap
- [x] Public profile experience
- [x] Dashboard and profile workflow
- [x] Platform adapter structure
- [x] Trust-level model
- [x] Recruiter, ATS, and JSON profile outputs
- [ ] Durable production database persistence
- [ ] Complete account ownership verification
- [ ] Expand reliable platform integrations
- [ ] Production hardening and end-to-end testing
⚠️ Current limitations
This is an active prototype, not yet a production-ready service.
- The current JSON store is intended for local development and a
  single process.
- PostgreSQL schema exists, but production persistence is not yet
  wired into the application.
- Account ownership verification is incomplete; fetched data is not
  automatically marked verified.
- LeetCode uses an unofficial endpoint and is disabled by default.
- HackerRank's data source and permitted use need further validation.
- Production-grade rate limiting, operational controls, and broader
  end-to-end testing remain future work.
For technical details, security considerations, and known gaps, read
[ARCHITECTURE.md](ARCHITECTURE.md).
🤝 Contributing
Contributions, ideas, and bug reports are welcome!
1. Check the existing
   issues.
2. Read ARCHITECTURE.md and docs/integrations.md.
3. Keep each platform's logic inside its own adapter.
4. Never invent metrics or mark an account verified without ownership
   proof.
5. Add tests for behavior changes.
6. Run tests, typecheck, and build before opening a pull request.
7. Never commit .env, API keys, tokens, or private user data.
📄 License
No LICENSE file was present in the repository root when this README
was prepared. Until a license is added, reuse and redistribution are not
granted by this README.
::: {align="center"}
### 💙 Built for developers whose work lives everywhere.

**One developer. Many platforms. One Passport.**

If you like the idea, consider giving the repository a ⭐

[⬆ Back to top](#-developer-passport)
:::
