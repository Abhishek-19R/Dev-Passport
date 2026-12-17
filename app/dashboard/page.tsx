import { redirect } from "next/navigation";
import Link from "next/link";
import { currentUser } from "../../auth";
import { enabledAdapters } from "../../src/integrations/registry";
import { describeMetrics, TIER_LABEL } from "../../src/profile/render";
import { getOrCreateUser } from "../../src/store/store";
import {
  logout,
  removePlatform,
  resyncPlatform,
  startOwnershipChallenge,
  togglePublic,
  verifyOwnershipAction,
} from "./actions";
import { DashboardPlatformForm } from "./DashboardPlatformForm";
import { ProfileSettingsForm } from "./ProfileSettingsForm";
import { Icon } from "../components/Icon";
import { BadgeList } from "../components/BadgeList";
import { SiteFooter } from "../components/SiteFooter";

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
    <>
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
                <Icon name="shield" size={14} />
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
                    color: user.isPublic ? "var(--ok)" : "var(--warn)",
                    borderColor: user.isPublic ? "var(--ok-border)" : "#fde68a",
                    background: user.isPublic ? "var(--ok-soft)" : "var(--warn-soft)",
                  }}
                >
                  {user.isPublic ? "● Profile is Public" : "○ Profile is Private"}
                </span>
              </div>

              <h1 className="dp-name">{user.name}</h1>
              <p className="dp-headline" style={{ marginBottom: "1rem" }}>
                Public handle: <strong>/u/{user.username}</strong> · {connectionCount} {connectionCount === 1 ? "platform" : "platforms"} connected
              </p>

              <div className="dp-quick-actions">
                <Link className="dp-btn dp-btn-primary" href={`/u/${user.username}`} target="_blank">
                  <Icon name="badge" size={16} />
                  Preview Public Passport
                </Link>
                <Link className="dp-btn dp-btn-highlight" href={`/u/${user.username}?view=recruiter`} target="_blank">
                  <Icon name="bolt" size={16} />
                  Recruiter Quick-Scan View
                </Link>
                <Link className="dp-btn dp-btn-outline" href={`/u/${user.username}/ats`} target="_blank">
                  <Icon name="description" size={16} />
                  Plain-Text ATS View
                </Link>
                <Link className="dp-btn dp-btn-outline" href="/jobs">
                  <Icon name="bolt" size={16} />
                  AI Job Matching (Soon)
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Profile Settings Editor */}
        <section className="dp-proof-card" style={{ gap: ".85rem" }}>
          <div>
            <span className="dp-tag">PROFILE CUSTOMIZATION</span>
            <h3 style={{ fontSize: "1.1rem", color: "var(--dp-text)", margin: ".2rem 0" }}>Identity &amp; Public Passport Details</h3>
            <p className="dp-sub">Shown on your public passport, recruiter quick-scan, and ATS resume export.</p>
          </div>
          <ProfileSettingsForm
            name={user.name}
            username={user.username}
            headline={user.headline || "Full-stack Software Engineer"}
            location={user.location || ""}
            bio={user.bio || ""}
            availability={user.availability || "open"}
          />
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

          <div className="dp-dashboard-list">
            {Object.entries(user.connections).map(([id, c]) => {
              const metrics = c.result.stats?.metrics ?? {};
              const hasDifficulty = metrics.easySolved !== undefined || metrics.mediumSolved !== undefined || metrics.hardSolved !== undefined;
              const diffBreakdown = hasDifficulty ? { easy: metrics.easySolved ?? 0, medium: metrics.mediumSolved ?? 0, hard: metrics.hardSolved ?? 0 } : null;
              const totalDiff = diffBreakdown ? diffBreakdown.easy + diffBreakdown.medium + diffBreakdown.hard : 0;
              const languages = c.languages || c.result.stats?.languages || [];
              const badges = c.badges || c.result.stats?.badges || [];
              const customHighlights = (c.highlights ?? []).filter(
                (h) => !(badges.length > 0 && (h.includes("★") || h.toLowerCase().includes("badge")))
              );

              const metricSummary = c.result.stats
                ? describeMetrics({
                    platform: c.displayName,
                    handle: c.handle,
                    url: c.result.sourceUrl,
                    tier: c.result.trustTier,
                    metrics: c.result.stats.metrics,
                    badges,
                    fetchedAt: "",
                  }) || (badges.length > 0 ? `${badges.length} Gold Badge${badges.length === 1 ? "" : "s"} (5★)` : (customHighlights[0] ?? "Connected profile"))
                : `Sync failed: ${c.result.error}`;

              const hasDetails =
                badges.length > 0 ||
                (diffBreakdown !== null && totalDiff > 0) ||
                languages.length > 0 ||
                customHighlights.length > 0;

              return (
              <article className="dp-dash-card" key={id}>
                <div className="dp-dash-head">
                  <div className="dp-dash-identity">
                    <div
                      className={`dp-platform-icon ${
                        id.includes("github")
                          ? "is-github"
                          : id.includes("leetcode")
                          ? "is-leetcode"
                          : id.includes("hackerrank")
                          ? "is-hackerrank"
                          : id.includes("codeforces")
                          ? "is-codeforces"
                          : id.includes("upwork")
                          ? "is-upwork"
                          : ""
                      }`}
                    >
                      <Icon
                        name={
                          id.includes("github")
                            ? "github"
                            : id.includes("leetcode")
                            ? "leetcode"
                            : id.includes("hackerrank")
                            ? "hackerrank"
                            : id.includes("codeforces")
                            ? "codeforces"
                            : id.includes("upwork")
                            ? "upwork"
                            : "hub"
                        }
                        size={20}
                      />
                    </div>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: ".5rem", flexWrap: "wrap" }}>
                        <h3 style={{ fontSize: "1.02rem" }}>{c.displayName}</h3>
                        <span className="dp-card-handle">@{c.handle}</span>
                        <span className={`stamp ${c.result.trustTier}`}>
                          {TIER_LABEL[c.result.trustTier]}
                        </span>
                      </div>
                      <div className="dp-metric-callout" style={{ marginTop: ".2rem" }}>
                        {metricSummary}
                      </div>
                    </div>
                  </div>

                  <div className="dp-dash-actions">
                    <span className="dp-time" style={{ fontFamily: "var(--dp-font-mono)", fontSize: ".74rem", color: "var(--subtle)", display: "inline-flex", alignItems: "center", gap: ".3rem", whiteSpace: "nowrap" }}>
                      <Icon name="sync" size={13} />
                      Synced {c.result.fetchedAt ? c.result.fetchedAt.slice(0, 10) : "Just now"}
                    </span>
                    {!id.startsWith("custom_") && (
                      <form action={resyncPlatform} style={{ margin: 0 }}>
                        <input type="hidden" name="platform" value={id} />
                        <button className="dp-btn dp-btn-xs" title="Refresh live metrics">
                          Re-sync
                        </button>
                      </form>
                    )}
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
                        style={{ background: "#fef2f2", color: "var(--danger)", borderColor: "#fecaca" }}
                      >
                        Remove
                      </button>
                    </form>
                  </div>
                </div>

                {(id === "github" || id === "leetcode") && !c.result.ownerVerified && (
                  <div className="dp-ownership-box">
                    {!c.result.ownershipChallenge ? (
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: ".65rem" }}>
                        <span style={{ fontSize: ".8rem", color: "var(--muted)" }}>
                          Prove ownership of <strong>@{c.handle}</strong> to {id === "github" ? "upgrade to Verified" : "mark Owner Verified"}.
                        </span>
                        <form action={startOwnershipChallenge} style={{ margin: 0 }}>
                          <input type="hidden" name="platform" value={id} />
                          <button className="dp-btn dp-btn-xs" type="submit">
                            Verify Ownership
                          </button>
                        </form>
                      </div>
                    ) : (
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: ".65rem" }}>
                        <span style={{ fontSize: ".8rem", color: "var(--ink)" }}>
                          Add <code style={{ background: "var(--surface)", padding: "2px 6px", borderRadius: "4px", border: "1px solid var(--line)" }}>{c.result.ownershipChallenge}</code> to your {id === "github" ? "GitHub bio" : "LeetCode display name"}, then click check:
                        </span>
                        <form action={verifyOwnershipAction} style={{ margin: 0 }}>
                          <input type="hidden" name="platform" value={id} />
                          <button className="dp-btn dp-btn-primary" style={{ padding: ".32rem .75rem", fontSize: ".76rem" }} type="submit">
                            Check &amp; Verify
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                )}

                {hasDetails && (
                  <div className="dp-dash-details">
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

                    {languages.length > 0 && (
                      <div className="dp-languages-section">
                        <div className="dp-lang-header">
                          <span>LANGUAGES</span>
                          <span className="dp-top-lang-pill">Top: {languages[0].name}</span>
                        </div>
                        <div className="dp-lang-chips">
                          {languages.map((l) => (
                            <span className="dp-lang-chip" key={l.name}>
                              {l.name}
                              <strong>
                                {l.solved ? `· ${l.solved}` : `· ${l.percentage}%`}
                              </strong>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {badges.length > 0 && <BadgeList badges={badges} />}

                    {customHighlights.length > 0 && (
                      <div className="dp-highlights-list">
                        {customHighlights.map((h, i) => (
                          <div className="dp-highlight-item" key={i}>
                            <Icon name="check_circle" size={15} style={{ color: "var(--ok)", marginTop: "2px" }} />
                            <span>{h}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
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
            All inputs are sanitized and validated against SSRF. Live API syncs are stamped <strong>Public Data</strong> with ISO-8601 timestamps until ownership is verified via OAuth; custom links are stamped <strong>Link Only</strong>.
          </p>
        </section>
      </main>
    </div>
    <SiteFooter />
    </>
  );
}
