import Link from "next/link";
import { headers } from "next/headers";
import { getProfile } from "../src/profile/demo";
import { atsText, describeMetrics, TIER_LABEL } from "../src/profile/render";
import { getBaseUrl } from "../src/lib/url";
import { SiteFooter } from "./components/SiteFooter";

const TIERS = [
  ["verified", "Proven through official login or API. Strongest signal."],
  ["public_unofficial", "Public data fetched from a live API without OAuth ownership proof."],
  ["self_reported", "Typed in by the developer. Shown, never disguised as verified."],
  ["link_only", "We link to the original profile. Nothing is claimed."],
] as const;

export default async function Home() {
  const base = getBaseUrl(await headers());
  const p = getProfile("asha-rao")!;

  return (
    <>
    <div className="wrap">
      <nav>
        <Link className="brand" href="/"><i>DP</i>Developer Passport</Link>
        <div style={{ display: "flex", gap: ".6rem", alignItems: "center", flexWrap: "wrap" }}>
          <Link className="btn-link" href="/jobs">AI Job Match</Link>
          <Link className="btn-link" href="/recruiter">For Recruiters</Link>
          <Link className="btn alt" href="/u/asha-rao">Sample passport</Link>
          <Link className="btn" href="/login">Sign in / Dashboard →</Link>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div>
            <span className="eyebrow">Proof-of-work, with receipts</span>
            <h1>Your code, <em>with receipts.</em></h1>
            <p className="lead">
              Connect GitHub, Codeforces, LeetCode, Upwork, and your coding profiles. Share one link where every metric shows its source, sync date, and trust tier.
            </p>
            <div className="row">
              <Link className="btn" href="/login">Sign in &amp; Create Passport</Link>
              <Link className="btn alt" href="/u/asha-rao">View sample passport</Link>
              <Link className="btn-link" href="/u/asha-rao?view=recruiter">Recruiter scan →</Link>
            </div>
          </div>

          <div className="book" aria-label="Sample passport preview">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: ".5rem" }}>
              <span className="eyebrow" style={{ marginBottom: 0 }}>Developer Passport</span>
              <span style={{ fontFamily: "var(--mono)", fontSize: ".7rem", color: "var(--subtle)" }}>
                /u/{p.username}
              </span>
            </div>
            <h3>{p.name}</h3>
            <p className="sub">{p.headline}</p>

            {p.platforms.map((e) => (
              <div className="mini" key={e.platform}>
                <div className="mini-label">
                  <strong>{e.platform}</strong>
                  <small>{describeMetrics(e) || "Connected profile"}</small>
                </div>
                <span className={`stamp ${e.tier}`}>{TIER_LABEL[e.tier]}</span>
              </div>
            ))}

            <div className="book-receipt">
              <span>Sources: github.com/asharao-dev · codeforces.com/profile/asharao</span>
              <span>Synced Nov 3, 2026</span>
            </div>
          </div>
        </section>

        <section className="s" id="trust-tiers">
          <span className="eyebrow">One profile, two audiences</span>
          <h2>Rich for people. Plain for machines.</h2>
          <div className="grid c2">
            <div className="card">
              <span className="tag">Recruiter view · /u/asha-rao</span>
              <h3>{p.name}</h3>
              <p>{p.headline}</p>
              <div className="recruiter-preview-rows">
                {p.platforms.map((e) => (
                  <div className="recruiter-preview-row" key={e.platform}>
                    <div className="recruiter-preview-meta">
                      <strong>{e.platform}</strong>
                      <span>
                        {describeMetrics(e) || "Connected profile"} · @{e.handle}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: ".5rem", flexShrink: 0 }}>
                      <span className={`stamp ${e.tier}`}>{TIER_LABEL[e.tier]}</span>
                      <a
                        href={e.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontFamily: "var(--mono)", fontSize: ".72rem", fontWeight: 600 }}
                        aria-label={`Inspect ${e.platform} source`}
                      >
                        ↗
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="tag">Screener view · /u/asha-rao/ats</span>
              <pre>{atsText(p, base)}</pre>
            </div>
          </div>
        </section>

        <section className="s" id="trust-tiers">
          <span className="eyebrow">Trust, made visible</span>
          <h2>Four stamps. No guessing.</h2>
          <div className="stamp-strip">
            {TIERS.map(([t, d]) => (
              <div className="stamp-strip-item" key={t}>
                <span className={`stamp ${t}`}>{TIER_LABEL[t]}</span>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="s" id="trust-tiers">
          <span className="eyebrow">How it works</span>
          <h2>From accounts to one link.</h2>
          <div className="steps-row">
            <div className="step-item">
              <span className="step-num">01 / SIGN IN</span>
              <h3>Connect your identity</h3>
              <p>Sign in with your account. We never ask for passwords from third-party coding platforms.</p>
            </div>
            <div className="step-item">
              <span className="step-num">02 / SYNC PLATFORMS</span>
              <h3>Pull verified receipts</h3>
              <p>Coding sites sync solved counts and ratings with timestamps. Freelance and portfolio links stay clearly labelled.</p>
            </div>
            <div className="step-item">
              <span className="step-num">03 / SHARE ONE LINK</span>
              <h3>Send to recruiters &amp; ATS</h3>
              <p>Toggle public visibility anytime, copy your resume one-liner, and share both human and plain-text views.</p>
            </div>
          </div>
        </section>

        <section className="s">
          <div className="dp-feature-banner">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: ".5rem", flexWrap: "wrap", marginBottom: ".35rem" }}>
                <span className="eyebrow" style={{ marginBottom: 0 }}>Roadmap · AI Career Layer</span>
                <span className="stamp public_unofficial">Coming Soon</span>
              </div>
              <h2 style={{ fontSize: "clamp(1.35rem, 3vw, 1.85rem)", margin: "0 0 .45rem" }}>
                AI Job Matching from your verified profile
              </h2>
              <p className="dp-sub" style={{ maxWidth: "42rem" }}>
                Soon, developers with a connected Passport will be able to match their verified languages, problem-solving depth, and freelance/OSS track record against open roles across job boards — with direct apply links.
              </p>
            </div>
            <Link className="btn alt" href="/jobs">
              Preview AI Job Match →
            </Link>
          </div>
        </section>
      </main>
    </div>
    <SiteFooter />
    </>
  );
}
