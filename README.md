::: {align="center"}
# 🪪 Developer Passport

### Your developer journey. One link. Every platform.

Bring your coding profiles, technical achievements, projects, and
developer communities together in one shareable profile --- while
keeping every platform independent.

[![GitHub](https://img.shields.io/badge/GitHub-Abhishek--19R-181717?style=for-the-badge&logo=github)](https://github.com/Abhishek-19R)
[![Status](https://img.shields.io/badge/Status-In%20Development-orange?style=for-the-badge)](#-project-status)
[![Contributions](https://img.shields.io/badge/Contributions-Welcome-brightgreen?style=for-the-badge)](#-contributing)

**[Explore the repository](https://github.com/Abhishek-19R/Dev-Passport)
· [Report a bug](https://github.com/Abhishek-19R/Dev-Passport/issues) ·
[Request a
feature](https://github.com/Abhishek-19R/Dev-Passport/issues)**
:::✨ The idea
A developer's work rarely lives in one place.

GitHub holds repositories and contributions. Competitive programming
platforms hold contest histories and problem-solving records. Learning
platforms, hackathons, communities, and freelance websites each tell
another part of the story.

Developer Passport gives those separate profiles one home.

Instead of replacing individual platforms with a single score, it
presents each platform in its own section --- so visitors can explore
the original work and context.
🎯 What makes it different?
  Typical profile aggregator          Developer Passport's direction
  Combines everything into one score  Keeps every platform independently
visible

  Supports only predefined platforms  Allows custom platforms, even
without an integration

  Shows numbers without enough        Makes data source and freshness
context                             visible

  Treats fetched data as proof of     Separates data fetching from
ownership                           account verification
Focuses only on coding statistics   Makes room for a developer's wider
technical footprint
🚀 Product highlights
- One shareable profile --- a single public URL for your developer
  presence.
- Independent platform sections --- GitHub, competitive
  programming, learning platforms, communities, and more each retain
  their own identity.
- Platform-specific data --- show metrics and achievements
  relevant to the source platform when reliable data access is
  available.
- Custom platforms --- add a platform with its name, username, and
  profile URL even when no dedicated integration exists.
- Transparent data status --- distinguish fetched, stale,
  self-reported, link-only, and verified information.
- Privacy controls --- choose what appears on the public Passport.
The project is actively evolving. The features and integrations
available in a particular checkout may differ from the product
direction described here. See Project status.

🧩 How it works
::: {align="center"}
``` text
Developer accounts & links
          │
          ▼
  Platform-specific adapters ─── Custom platform entries
          │                               │
          ▼                               ▼
  Fetch permitted public data       Store profile link
          │                               │
          └──────────────┬────────────────┘
                         ▼
               Developer Passport
                         │
              ┌──────────┴──────────┐
              ▼                     ▼
        Public profile        Structured profile data
          /u/username          JSON representation
```
:::Each integration is responsible for its own platform's data. A platform
that has no adapter can still be listed as a custom or link-only entry.
🔐 Trust & data principles
Developer Passport is designed around a few non-negotiable principles:
- No fabricated metrics. If data cannot be fetched, the profile
  should say so.
- Fetching is not verification. Reading a public profile does not
  prove that the Passport owner controls that account.
- Platform context matters. Metrics remain associated with the
  platform that produced them; no artificial global developer score.
- Respect platform rules. Integrations should use documented or
  otherwise permitted access methods and respect rate limits.
- Privacy by default. Public visibility should be an explicit user
  choice.
- Protect credentials. Never commit secrets, OAuth credentials,
  access tokens, or private keys.
🖥️ Screenshots
Screenshots of the current dashboard and public profile will be added
here as the interface stabilizes.

<!-- Add screenshots to docs/screenshots/ and uncomment:
<div align="center">
  <img src="docs/screenshots/dashboard.png" alt="Developer Passport dashboard" width="48%">
  <img src="docs/screenshots/public-profile.png" alt="Developer Passport public profile" width="48%">
</div>
-->
🛠️ Tech stack
The repository's manifests and implementation are the source of truth
for the current stack. The project currently includes a
TypeScript/JavaScript application and supporting data, authentication,
and test code.
<!-- Add technology badges here only after confirming the current stack from package.json and the source tree. -->
⚡ Run locally
Prerequisites
- Git
- Node.js version supported by the repository
- npm version supported by the repository
Check package.json, .nvmrc, .npmrc, and the CI workflow for the
exact supported versions.
1. Clone the repository
git clone https://github.com/Abhishek-19R/Dev-Passport.git
cd Dev-Passport
2. Install dependencies
npm ci
3. Configure environment variables
On Windows PowerShell:
Copy-Item .env.example .env
Fill in the required local values described in the project
documentation. Keep real credentials in .env and never commit that
file.
4. Start the app
Inspect the available scripts:
npm run
Use the development or demo script documented by the current repository.
For example, if demo is available:
npm run demo
Open the local URL printed in the terminal.
5. Run checks
npm run verify
Run any additional test or smoke-test commands documented in the
repository before submitting changes.
📁 Project structure
The exact structure may evolve. Key areas currently include:
app/          Application routes and UI
data/         Data and persistence-related code
db/           Database-related code
docs/         Architecture, setup, and security documentation
scripts/      Development and maintenance scripts
src/          Shared logic and platform adapters
tests/        Automated tests
🗺️ Project status
Developer Passport is under active development.

Current work is focused on:
- A clear profile creation and editing experience
- A public, shareable Passport
- Independent sections for supported and custom platforms
- Platform-specific data fetching and refresh
- Clear data provenance, freshness, and verification states
- Reliable setup and contribution workflows
Important: A platform appearing in the product vision does not mean
its integration is already implemented. Check the source code,
documentation, and current issues for the actual status of each
integration.
🤝 Contributing
Contributions, bug reports, and thoughtful feature suggestions are
welcome.
1. Check existing issues before opening a new one.
2. Read the relevant documentation in docs/.
3. Keep platform integrations isolated and specific to their source
   platform.
4. Do not invent metrics or claim account verification without a real
   verification mechanism.
5. Add or update tests for behavior changes.
6. Run the repository's verification commands.
7. Never commit secrets, tokens, or private user data.
For a new platform, a link-only/custom entry should remain possible even
without an adapter. If you add an adapter, document its data source,
permissions, rate limits, refresh behavior, and fallback behavior.
📜 License
A license has not yet been confirmed in this README. Check the
repository for a LICENSE file before reusing, modifying, or
redistributing this project. If the project is intended to be open
source, add a suitable license.
::: {align="center"}
### Built to make every part of your developer journey easier to explore.

**One developer. Many platforms. One Passport.**

⭐ If you find the idea useful, consider starring the repository.
:::
