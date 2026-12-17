import Link from "next/link";
import { currentUser } from "../../auth";
import { getOrCreateUser } from "../../src/store/store";
import { toProfile } from "../../src/profile/load";
import { extractJobSignals } from "../../src/jobs/match";
import { SiteFooter } from "../components/SiteFooter";
import { Icon } from "../components/Icon";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "AI Job Matching (Coming Soon) · Developer Passport",
  description: "AI-powered role matching built on your verified Developer Passport skills and proof-of-work.",
};

export default async function JobsPage() {
  const session = await currentUser();
  const user = session ? await getOrCreateUser(session.id, session.name, session.email) : null;
  const profile = user ? toProfile(user) : null;
  const signals = profile ? extractJobSignals(profile) : null;

  return (
    <>
      <div className="wrap">
        <nav>
          <Link className="brand" href="/">
            <i>DP</i>Developer Passport
          </Link>
          <div style={{ display: "flex", gap: ".55rem", alignItems: "center", flexWrap: "wrap" }}>
            <Link className="btn-link" href="/recruiter">
              Recruiter compare
            </Link>
            {session ? (
              <Link className="btn" href="/dashboard">
                Dashboard
              </Link>
            ) : (
              <Link className="btn" href="/login">
                Sign in
              </Link>
            )}
          </div>
        </nav>

        <main className="pwrap">
          <header className="dp-hero">
            <div className="dp-badge-cluster">
              <span className="dp-protocol-tag">Upcoming Feature</span>
              <span className="stamp public_unofficial">Coming Soon · AI Powered</span>
            </div>

            <h1 className="dp-name" style={{ fontSize: "clamp(1.65rem, 3.5vw, 2.3rem)" }}>
              AI Job Matching from Your Verified Passport
            </h1>
            <p className="dp-headline" style={{ maxWidth: "46rem" }}>
              Instead of filling out repetitive job-board profiles, an AI matcher will read your connected platforms, verified languages, and algorithmic signals to surface roles you actually qualify for — with direct apply links.
            </p>

            <div className="dp-quick-actions">
              {session ? (
                <Link href="/dashboard" className="dp-btn dp-btn-primary">
                  <Icon name="badge" size={16} />
                  Back to Developer Console
                </Link>
              ) : (
                <Link href="/login" className="dp-btn dp-btn-primary">
                  <Icon name="login" size={16} />
                  Sign in &amp; Build Your Passport
                </Link>
              )}
              <Link href="/u/asha-rao" className="dp-btn dp-btn-outline">
                View Sample Passport
              </Link>
            </div>
          </header>

          {profile && signals && (
            <section className="dp-proof-card" aria-label="Your current passport signals">
              <div>
                <span className="dp-tag">YOUR CURRENT PASSPORT SIGNALS</span>
                <h2 style={{ fontSize: "1.15rem", margin: ".2rem 0" }}>
                  Ready for AI Matching ({profile.name})
                </h2>
                <p className="dp-sub">
                  Headline: <strong>{signals.roleQuery}</strong> · {profile.platforms.length}{" "}
                  {profile.platforms.length === 1 ? "platform" : "platforms"} connected
                </p>
              </div>

              {signals.skills.length > 0 ? (
                <div className="dp-lang-chips">
                  {signals.skills.map((s) => (
                    <span className="dp-lang-chip" key={s}>
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="dp-sub">
                  Connect GitHub, LeetCode, or HackerRank on your dashboard so the AI matcher can read your verified stack.
                </p>
              )}
            </section>
          )}

          <section className="dp-section" aria-label="How AI Job Matching will work">
            <div className="dp-section-header">
              <div>
                <h2>How It Will Work</h2>
                <p className="dp-sub">Built for real users once AI ranking is connected — zero fake or generic listings.</p>
              </div>
            </div>

            <div className="steps-row">
              <div className="step-item">
                <span className="step-num">01 / READ SIGNALS</span>
                <h3>Analyze your Passport</h3>
                <p>Reads your synced languages, problem-solving depth, and freelance/OSS track record directly from your profile.</p>
              </div>
              <div className="step-item">
                <span className="step-num">02 / AI MATCHING</span>
                <h3>Rank real open roles</h3>
                <p>Matches your verified stack against live engineering openings across multiple job platforms without keyword spam.</p>
              </div>
              <div className="step-item">
                <span className="step-num">03 / DIRECT APPLY</span>
                <h3>One-click apply with proof</h3>
                <p>Opens the original company or job-board application link with your verified Passport URL ready to attach.</p>
              </div>
            </div>
          </section>
        </main>
      </div>

      <SiteFooter />
    </>
  );
}
