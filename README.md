# 🪪 Developer Passport

**Your developer journey. One link. Every platform.**

A unified, shareable profile for your GitHub, coding platforms, achievements, and technical footprint.

[![Next.js](https://img.shields.io/badge/Next.js-App%20Router-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-UI-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)
[![Status](https://img.shields.io/badge/Status-Active%20Development-orange)](https://github.com/Abhishek-19R/Dev-Passport)

[Live Demo](#-demo) · [Features](#-features) · [Getting Started](#-getting-started) · [Architecture](ARCHITECTURE.md) · [Contributing](#-contributing)

---

## ✨ Features

| Profile | Platform integrations | Data access |
|---|---|---|
| One public, shareable developer profile | Independent cards for each platform | Recruiter quick-scan view |
| Platform-specific metrics | Link-only support for custom platforms | ATS-friendly plain-text output |
| Clear trust and source labels | GitHub, Codeforces, LeetCode, and HackerRank adapters | Machine-readable JSON and Schema.org metadata |

## 🛡️ Trust model

Profile data is labeled so readers know how much proof is available.

| Level | Meaning |
|---|---|
| ✅ **Verified** | Account ownership has been proven |
| 🌍 **Public data** | Fetched from public sources; ownership may not be proven |
| ✍️ **Self-reported** | Entered directly by the developer |
| 🔗 **Link only** | A link to the original profile; no metrics claimed |

> A public profile fetch does not prove that the Passport owner controls the linked account.

## 🔌 Integrations

| Platform | Available data | Status / note |
|---|---|---|
| 🐙 **GitHub** | Public repositories, followers, stars, languages | Public API |
| 🏅 **Codeforces** | Rating and accepted-problem data | Official API; submission fetch is capped |
| 🧩 **LeetCode** | Profile statistics | Unofficial endpoint; disabled by default |
| ⭐ **HackerRank** | Badge data | Source and permitted use require validation |
| 🌐 **Other platforms**	| Profile URL, platform name and optional description | No dedicated integration required |

> An adapter does not guarantee official support or production readiness. See [`docs/integrations.md`](docs/integrations.md).

## 🚀 Demo

### 👩‍💻 Asha Rao

**Demo username:** [`/u/asha-rao`](/u/asha-rao)

> Demo content only — not a real account or live-verified achievements.

Start the app locally, then open:

```text
http://localhost:3000/u/asha-rao
```

## 🧭 Profile routes

| Route | Output |
|---|---|
| `/u/[username]` | Public Developer Passport |
| `/u/[username]?view=recruiter` | Recruiter quick-scan view |
| `/u/[username]/ats` | Plain-text ATS profile |
| `/u/[username]/profile.json` | Machine-readable JSON profile |

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js App Router, React |
| Language | TypeScript |
| Authentication | Auth.js (NextAuth v5 beta) |
| Testing | Vitest |
| Development persistence | Local JSON store |
| Database direction | PostgreSQL schema and migration included |

## ⚡ Getting started

### Prerequisites

- Node.js 22+
- npm
- Git

### 1. Clone and install

```bash
git clone https://github.com/Abhishek-19R/Dev-Passport.git
cd Dev-Passport
npm install
```

### 2. Configure environment

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Add the following values:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
SITE_URL=http://localhost:3000
AUTH_SECRET=your-generated-secret
AUTH_GOOGLE_ID=your-google-client-id
AUTH_GOOGLE_SECRET=your-google-client-secret
ENABLE_DEV_LOGIN=true
```

Generate an Auth.js secret:

```bash
npx auth secret
```

`ENABLE_DEV_LOGIN=true` enables local Credentials sign-in. It is disabled in production. Configure Google OAuth credentials to test Google sign-in.

LeetCode is disabled by default because it uses an unofficial endpoint.

### 3. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Run checks

```bash
npm test
npm run typecheck
npm run build
```

## 🗂️ Project structure

```text
Dev-Passport/
├── app/
│   ├── dashboard/       # Dashboard and profile actions
│   ├── login/           # Authentication UI
│   ├── u/[username]/    # Public profile and data endpoints
│   └── components/      # Shared UI
├── db/migrations/       # PostgreSQL migration
├── docs/                # Integration documentation
├── src/
│   ├── domain/          # Core domain types
│   ├── integrations/    # Platform adapters and trust logic
│   ├── profile/         # Profile loading and demo data
│   ├── store/           # Local development persistence
│   └── lib/             # Shared utilities
├── tests/               # Automated tests
├── auth.ts              # Auth.js configuration
└── ARCHITECTURE.md      # Architecture and known limitations
```

## 🗺️ Roadmap

- [x] Public profile experience
- [x] Dashboard and profile workflow
- [x] Platform adapter structure
- [x] Trust-level model
- [x] Recruiter, ATS, and JSON profile outputs
- [ ] Durable production database persistence
- [ ] Complete account ownership verification
- [ ] Expand reliable platform integrations
- [ ] Production hardening and end-to-end testing

## ⚠️ Current limitations

- The JSON store is intended for local development and a single process.
- PostgreSQL support exists, but production persistence is not wired up.
- Ownership verification is incomplete; public data is not automatically verified.
- LeetCode uses an unofficial endpoint and is disabled by default.
- HackerRank's source and permitted use need further validation.
- Production-grade rate limiting, operational controls, and broader end-to-end testing remain future work.

Technical details and known gaps are documented in [`ARCHITECTURE.md`](ARCHITECTURE.md).

## 🤝 Contributing

1. Check existing [issues](https://github.com/Abhishek-19R/Dev-Passport/issues).
2. Read [`ARCHITECTURE.md`](ARCHITECTURE.md) and [`docs/integrations.md`](docs/integrations.md).
3. Keep platform logic inside its own adapter.
4. Never invent metrics or mark an account verified without ownership proof.
5. Add tests for behavior changes.
6. Run tests, typecheck, and build before opening a pull request.
7. Never commit `.env`, API keys, tokens, or private user data.

## 📄 License

No license file is present in the repository. Until a license is added, reuse and redistribution are not granted.

---

<div align="center">

**Built for developers whose work lives everywhere.**

One developer. Many platforms. One Passport.

If you like the idea, consider giving the repository a ⭐

[Back to top](#-developer-passport)

</div>
