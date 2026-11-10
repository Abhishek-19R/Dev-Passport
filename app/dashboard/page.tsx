import { redirect } from "next/navigation";
import Link from "next/link";
import { currentUser } from "../../auth";
import { enabledAdapters } from "../../src/integrations/registry";
import { describeMetrics, TIER_LABEL } from "../../src/profile/render";
import { getOrCreateUser } from "../../src/store/store";
import { logout, removePlatform, togglePublic, updateHeadline } from "./actions";
import { DashboardPlatformForm } from "./DashboardPlatformForm";

export default async function Dashboard() {
  const session = await currentUser();
  if (!session) redirect("/login");
  const user = await getOrCreateUser(session.id, session.name, session.email);
  const adapterOptions = enabledAdapters(process.env).map((a) => ({
    id: a.id,
    displayName: a.displayName,
  }));
  const connectionCount = Object.keys(user.connections).length;

  return (
    <div className="wrap">
      {/* Navigation */}
      <nav>
        <Link className="brand" href="/">
          <i>DP</i>Developer Passport
        </Link>
        <div style={{ display: "flex", gap: ".6rem", alignItems: "center" }}>
          <Link
            className="btn alt"
            href={`/u/${user.username}`}
            target="_blank"
            style={{ fontSize: ".85rem", padding: ".5rem .85rem" }}
          >
            View Passport ↗
          </Link>
          <form action={logout}>
            <button className="btn alt" style={{ fontSize: ".85rem", padding: ".5rem .85rem" }}>
              Sign out
            </button>
          </form>
        </div>
      </nav>

      <main className="pwrap">
        {/* Header */}
        <header className="dp-hero">
          <div className="dp-hero-content">
            <div className="dp-avatar-wrapper">
              <div className="dp-avatar" aria-hidden="true">
                {user.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
              </div>
              <div className="dp-avatar-badge" title="Authenticated Developer">
                <span className="material-symbols-outlined">shield</span>
              </div>
            </div>

            <div className="dp-identity">
              <div className="dp-badge-cluster">
                <span className="dp-protocol-tag">
                  <span className="dp-pulse-indicator-small" /> DEVELOPER CONSOLE
                </span>
                <span
                  className="dp-status-pill"
                  style={{
                    color: user.isPublic ? "var(--dp-primary)" : "var(--dp-warn)",
                    borderColor: user.isPublic ? "rgba(16, 185, 129, 0.3)" : "rgba(245, 158, 11, 0.3)",
                    background: user.isPublic ? "rgba(16, 185, 129, 0.1)" : "rgba(245, 158, 11, 0.1)",
                  }}
                >
                  {user.isPublic ? "● Profile is Public & Searchable" : "○ Profile is Private (Hidden)"}
                </span>
              </div>

              <h1 className="dp-name">{user.name}</h1>
              <p className="dp-headline" style={{ marginBottom: "1rem" }}>
                Public handle: <strong>/u/{user.username}</strong> · {connectionCount} platform{connectionCount === 1 ? "" : "s"} connected
              </p>

              <div className="dp-quick-actions">
                <Link className="dp-btn dp-btn-primary" href={`/u/${user.username}`} target="_blank">
                  <span className="material-symbols-outlined text-sm">badge</span>
                  Preview Public Passport
                </Link>
                <Link className="dp-btn dp-btn-highlight" href={`/u/${user.username}?view=recruiter`} target="_blank">
                  <span className="material-symbols-outlined text-sm">bolt</span>
                  Recruiter Quick-Scan View
                </Link>
                <Link className="dp-btn dp-btn-outline" href={`/u/${user.username}/ats`} target="_blank">
                  <span className="material-symbols-outlined text-sm">description</span>
                  Plain-Text ATS View
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Headline Editor */}
        <section className="dp-proof-card" style={{ gap: ".75rem" }}>
          <form action={updateHeadline} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem" }}>
            <div style={{ flex: 1, minWidth: "16rem" }}>
              <span className="dp-tag">PROFILE CUSTOMIZATION</span>
              <h3 style={{ fontSize: "1.1rem", color: "var(--dp-text)", margin: ".2rem 0" }}>Your Professional Headline</h3>
              <p className="dp-sub">Displayed prominently to recruiters and embedded in your ATS resume one-liner.</p>
              <input
                name="headline"
                defaultValue={user.headline || "Full-stack Software Engineer"}
                placeholder="e.g. Senior Full-Stack Engineer · Go, Rust, React, Cloud"
                maxLength={100}
                style={{ marginTop: ".5rem" }}
              />
            </div>
            <button className="dp-btn dp-btn-primary" type="submit">
              Update Headline
            </button>
          </form>
        </section>

        {/* Visibility Setting */}
        <section className="dp-proof-card" style={{ gap: ".75rem" }}>
          <form action={togglePublic} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <h3 style={{ fontSize: "1.1rem", color: "var(--dp-text)", margin: 0 }}>Public Visibility</h3>
              <p className="dp-sub">
                When enabled, recruiters and automated screeners can access your verified passport. When disabled, your URL returns a 404 error.
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
              <label style={{ display: "flex", alignItems: "center", gap: ".5rem", cursor: "pointer", fontFamily: "var(--dp-font-mono)", fontSize: ".85rem" }}>
                <input type="checkbox" name="public" defaultChecked={user.isPublic} style={{ cursor: "pointer", width: "1.2rem", height: "1.2rem" }} />
                <span>Make profile public</span>
              </label>
              <button className="dp-btn dp-btn-primary" type="submit">
                Save
              </button>
            </div>
          </form>
        </section>

        {/* Connected Platforms */}
        <section className="dp-section">
          <div className="dp-section-header">
            <div>
              <h2>Your Connected Platforms ({connectionCount})</h2>
              <p className="dp-sub">Every connected platform is validated against SSRF and verified with timestamps.</p>
            </div>
          </div>

          <div className="dp-proof-grid">
            {Object.entries(user.connections).map(([id, c]) => {
              const metrics = c.result.stats?.metrics ?? {};
              // Build difficulty breakdown from metrics (same logic as toProfile)
              const hasDifficulty = metrics.easySolved !== undefined || metrics.mediumSolved !== undefined || metrics.hardSolved !== undefined;
              const diffBreakdown = hasDifficulty ? { easy: metrics.easySolved ?? 0, medium: metrics.mediumSolved ?? 0, hard: metrics.hardSolved ?? 0 } : null;
              const totalDiff = diffBreakdown ? diffBreakdown.easy + diffBreakdown.medium + diffBreakdown.hard : 0;

              // Auto-generate highlights from metrics
              const autoHighlights: string[] = c.highlights ? [...c.highlights] : [];
              const lower = c.displayName.toLowerCase();
              if (lower.includes("github")) {
                if (metrics.publicRepos !== undefined) autoHighlights.push(`${metrics.publicRepos} Public Repositories`);
                if (metrics.followers !== undefined) autoHighlights.push(`${metrics.followers} Followers`);
              } else if (lower.includes("leetcode")) {
                if (diffBreakdown && diffBreakdown.hard > 0) autoHighlights.push(`${diffBreakdown.hard} Hard algorithms solved`);
                if (metrics.problemsSolved !== undefined) autoHighlights.push(`${metrics.problemsSolved} total problems accepted`);
              } else if (lower.includes("codeforces")) {
                if (metrics.rating !== undefined) autoHighlights.push(`Current Rating: ${metrics.rating}`);
                if (metrics.maxRating !== undefined) autoHighlights.push(`Max Rating: ${metrics.maxRating}`);
              }

              return (
              <article className="dp-proof-card" key={id}>
                <div className="dp-card-top">
                  <div className="dp-card-title">
                    <div className="dp-platform-icon">
                      <span className="material-symbols-outlined">
                        {id.includes("github")
                          ? "code"
                          : id.includes("leetcode")
                          ? "terminal"
                          : id.includes("codeforces")
                          ? "psychology"
                          : "hub"}
                      </span>
                    </div>
                    <div>
                      <h3>{c.displayName}</h3>
                      <span className="dp-card-handle">@{c.handle}</span>
                    </div>
                  </div>

                  <span className={`stamp ${c.result.trustTier}`}>
                    {TIER_LABEL[c.result.trustTier]}
                  </span>
                </div>

                <div className="dp-metric-callout">
                  {c.result.stats
                    ? describeMetrics({
                        platform: c.displayName,
                        handle: c.handle,
                        url: c.result.sourceUrl,
                        tier: c.result.trustTier,
                        metrics: c.result.stats.metrics,
                        badges: c.badges,
                        fetchedAt: "",
                      }) || (c.badges && c.badges.length > 0 ? `${c.badges.length} Gold Language Badges (5★)` : (autoHighlights[0] ?? "Profile connected"))
                    : `Sync failed: ${c.result.error}`}
                </div>

                {/* Skill Badges & Star Ratings (HackerRank / Custom) */}
                {c.badges && c.badges.length > 0 && (
                  <div className="dp-badges-matrix" style={{ marginTop: ".5rem" }}>
                    {c.badges.map((b) => (
                      <div className="dp-badge-row" key={b.name}>
                        <div className="dp-badge-skill">
                          <span className="material-symbols-outlined text-xs" style={{ color: "var(--dp-primary)" }}>
                            workspace_premium
                          </span>
                          <span>{b.name}</span>
                        </div>
                        <div className="dp-badge-meta">
                          <span className="dp-star-rating" title={`${b.stars}/${b.maxStars} Stars`}>
                            {Array.from({ length: b.maxStars }, (_, i) => (
                              <span
                                key={i}
                                className={i < b.stars ? "dp-star-filled" : "dp-star-empty"}
                              >
                                ★
                              </span>
                            ))}
                          </span>
                          <span className="dp-badge-fraction">{b.stars}/{b.maxStars}</span>
                          {b.label && <span className="dp-badge-label">{b.label}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Rich Difficulty Breakdown for LeetCode / Codeforces */}
                {diffBreakdown && totalDiff > 0 && (
                  <div className="dp-difficulty-container">
                    <div className="dp-diff-legend">
                      <span className="dp-diff-item">
                        <span className="dp-diff-dot easy" />
                        <strong>{diffBreakdown.easy}</strong> Easy ({Math.round((diffBreakdown.easy / totalDiff) * 100)}%)
                      </span>
                      <span className="dp-diff-item">
                        <span className="dp-diff-dot medium" />
                        <strong>{diffBreakdown.medium}</strong> Medium ({Math.round((diffBreakdown.medium / totalDiff) * 100)}%)
                      </span>
                      <span className="dp-diff-item">
                        <span className="dp-diff-dot hard" />
                        <strong>{diffBreakdown.hard}</strong> Hard ({Math.round((diffBreakdown.hard / totalDiff) * 100)}%)
                      </span>
                    </div>
                    <div className="dp-difficulty-bar">
                      <div className="dp-diff-segment dp-diff-easy" style={{ width: `${(diffBreakdown.easy / totalDiff) * 100}%` }} />
                      <div className="dp-diff-segment dp-diff-medium" style={{ width: `${(diffBreakdown.medium / totalDiff) * 100}%` }} />
                      <div className="dp-diff-segment dp-diff-hard" style={{ width: `${(diffBreakdown.hard / totalDiff) * 100}%` }} />
                    </div>
                  </div>
                )}

                {/* Real Language Statistics */}
                {((c.languages || c.result.stats?.languages) ?? []).length > 0 && (
                  <div className="dp-languages-section" style={{ marginTop: ".5rem" }}>
                    <div className="dp-lang-header">
                      <span>LANGUAGE USAGE</span>
                      <span className="dp-top-lang-pill">
                        Top Language: {(c.languages || c.result.stats?.languages)![0].name}
                      </span>
                    </div>
                    <div className="dp-lang-chips">
                      {(c.languages || c.result.stats?.languages)!.map((l) => (
                        <span className="dp-lang-chip" key={l.name}>
                          {l.name}
                          <strong>
                            {l.solved ? `· ${l.solved} solved` : `· ${l.percentage}%`}
                          </strong>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Auto-generated highlights */}
                {autoHighlights.length > 0 && (
                  <div className="dp-highlights-list" style={{ marginTop: ".5rem" }}>
                    {autoHighlights.map((h, i) => (
                      <div className="dp-highlight-item" key={i}>
                        <span className="material-symbols-outlined">check_circle</span>
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                )}

                <footer className="dp-card-foot">
                  <div className="dp-provenance-info">
                    <span className="dp-time">
                      <span className="material-symbols-outlined text-xs">sync</span>
                      Synced {c.result.fetchedAt ? c.result.fetchedAt.slice(0, 10) : "Just now"}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: ".5rem", alignItems: "center" }}>
                    <a
                      href={c.result.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dp-btn dp-btn-xs"
                    >
                      Source ↗
                    </a>
                    <form action={removePlatform} style={{ margin: 0 }}>
                      <input type="hidden" name="platform" value={id} />
                      <button
                        className="dp-btn dp-btn-xs"
                        style={{ background: "rgba(244, 63, 94, 0.15)", color: "#f43f5e", borderColor: "rgba(244, 63, 94, 0.3)" }}
                      >
                        Remove
                      </button>
                    </form>
                  </div>
                </footer>
              </article>
              );
            })}

            {connectionCount === 0 && (
              <div className="dp-empty-category">
                <p>No platforms added yet. Connect your first platform below.</p>
              </div>
            )}
          </div>
        </section>

        {/* Add Platform Section */}
        <section className="dp-proof-card" style={{ gap: "1rem" }}>
          <div>
            <span className="dp-tag">INTEGRATIONS</span>
            <h3 style={{ fontSize: "1.25rem", color: "var(--dp-text)", margin: ".2rem 0" }}>Connect Any Platform or Portfolio</h3>
            <p className="dp-sub">Connect official coding accounts or add custom showcase links (Upwork, Kaggle, GitLab, Substack, etc.).</p>
          </div>

          <DashboardPlatformForm adapters={adapterOptions} />

          <p className="dp-sub" style={{ fontSize: ".8rem" }}>
            All inputs are sanitized and validated against SSRF. Live API syncs are verified with ISO-8601 timestamps.
          </p>
        </section>
      </main>
    </div>
  );
}
