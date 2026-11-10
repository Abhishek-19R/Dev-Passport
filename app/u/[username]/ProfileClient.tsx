"use client";

import React, { useState } from "react";
import type { Profile, PlatformEntry } from "../../../src/profile/demo";
import { TIER_LABEL, describeMetrics, resumeLine, summarize } from "../../../src/profile/render";

interface Props {
  profile: Profile;
  baseUrl: string;
  initials: string;
  mrz: string;
  initialRecruiterMode?: boolean;
}

export function ProfileClient({ profile, baseUrl, initials, mrz, initialRecruiterMode = false }: Props) {
  const [showRecruiterScan, setShowRecruiterScan] = useState(initialRecruiterMode);
  const [activeTab, setActiveTab] = useState<"all" | "dsa" | "oss" | "client">("all");
  const [snippetTab, setSnippetTab] = useState<"latex" | "markdown" | "text">("latex");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const summary = summarize(profile);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const copyToClipboard = async (text: string, label: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      showToast(`${label} copied to clipboard!`);
    } catch {
      showToast("Failed to copy. Please copy manually.");
    }
  };

  // Categorization helpers
  const getCategory = (pName: string): "dsa" | "oss" | "client" | "other" => {
    const lower = pName.toLowerCase();
    if (lower.includes("leetcode") || lower.includes("codeforces") || lower.includes("hackerrank") || lower.includes("codechef")) {
      return "dsa";
    }
    if (lower.includes("github") || lower.includes("gitlab") || lower.includes("bitbucket")) {
      return "oss";
    }
    if (lower.includes("upwork") || lower.includes("freelance") || lower.includes("contra") || lower.includes("fiverr") || lower.includes("toptal")) {
      return "client";
    }
    return "other";
  };

  const filteredPlatforms = profile.platforms.filter((p) => {
    if (activeTab === "all") return true;
    return getCategory(p.platform) === activeTab;
  });

  // Build dynamic KPI cards based on actual platform data
  interface KpiCard { label: string; stampClass: string; stampText: string; value: string; subtitle: string; foot?: string; progressPercent?: number; }
  const kpiCards: KpiCard[] = [];

  // 1. DSA / Algorithms card — always show if any problems are solved
  const totalSolved = summary.verifiedSolved + summary.otherSolved;
  if (totalSolved > 0) {
    const foot = summary.otherSolved > 0
      ? `${summary.verifiedSolved > 0 ? `${summary.verifiedSolved} verified + ` : ""}${summary.otherSolved} self-reported`
      : "Verified via Official APIs";
    kpiCards.push({
      label: "ALGORITHMS & DSA",
      stampClass: summary.verifiedSolved > 0 ? "verified" : "self_reported",
      stampText: summary.verifiedSolved > 0 ? "VERIFIED" : "SELF-REPORTED",
      value: `${totalSolved}+`,
      subtitle: "Problems Solved Across Platforms",
      foot,
    });
  }

  // 2. Open Source card — if GitHub connected
  const ghPlatform = profile.platforms.find((p) => p.platform.toLowerCase().includes("github"));
  if (ghPlatform) {
    const repos = ghPlatform.metrics.publicRepos;
    const followers = ghPlatform.metrics.followers;
    kpiCards.push({
      label: "OPEN SOURCE & CODE",
      stampClass: ghPlatform.tier,
      stampText: ghPlatform.tier === "verified" ? "VERIFIED" : "SELF-REPORTED",
      value: repos !== undefined ? `${repos}` : "—",
      subtitle: `Public Repositories${followers !== undefined ? ` · ${followers} Followers` : ""}`,
      foot: `Synced from GitHub @${ghPlatform.handle}`,
    });
  }

  // 3. Competition rating card — if Codeforces connected
  const cfPlatform = profile.platforms.find((p) => p.platform.toLowerCase().includes("codeforces"));
  if (cfPlatform && cfPlatform.metrics.rating !== undefined) {
    kpiCards.push({
      label: "COMPETITIVE RATING",
      stampClass: cfPlatform.tier,
      stampText: cfPlatform.tier === "verified" ? "VERIFIED" : "SELF-REPORTED",
      value: `${cfPlatform.metrics.rating}`,
      subtitle: `Codeforces Rating${cfPlatform.metrics.maxRating ? ` · Max ${cfPlatform.metrics.maxRating}` : ""}`,
      foot: `${cfPlatform.metrics.problemsSolved ?? 0} problems solved`,
    });
  }

  // 4. Freelance/client card — if Upwork etc. connected
  const clientPlatform = profile.platforms.find((p) => getCategory(p.platform) === "client");
  if (clientPlatform) {
    const firstHighlight = clientPlatform.highlights?.[0] ?? "Profile Connected";
    kpiCards.push({
      label: "CLIENT & FREELANCE",
      stampClass: clientPlatform.tier,
      stampText: TIER_LABEL[clientPlatform.tier].toUpperCase().replace(/\s.*/, ""),
      value: clientPlatform.badges?.[0] ? `${clientPlatform.badges[0].stars}/${clientPlatform.badges[0].maxStars}` : "✓",
      subtitle: clientPlatform.platform,
      foot: firstHighlight,
    });
  }

  // 5. Trust / Integrity meter — always show
  kpiCards.push({
    label: "INTEGRITY METER",
    stampClass: "verified",
    stampText: "TRUST",
    value: `${summary.verifiedCount} / ${summary.total}`,
    subtitle: "Platforms Proven & Synced",
    progressPercent: Math.round((summary.verifiedCount / Math.max(1, summary.total)) * 100),
  });

  // Build recruiter summary based on actual data
  const coreStack = Array.from(new Set(
    profile.platforms
      .flatMap((p) => p.languages?.map((l) => l.name) ?? [])
  )).slice(0, 5);

  const recruiterSummaryText = `Candidate: ${profile.name} (${profile.headline})
Verified Developer Passport: ${baseUrl}/u/${profile.username}
- Algorithmic Proof: ${totalSolved} solved${summary.verifiedCount > 0 ? ` (${summary.verifiedSolved} verified via API)` : " (self-reported)"} across ${summary.total} platforms${coreStack.length > 0 ? `\n- Core Stack: ${coreStack.join(", ")}` : ""}
- Key Evidence:
${profile.platforms.map((p) => `  * ${p.platform} [${TIER_LABEL[p.tier]}]: ${describeMetrics(p) || "Profile Connected"} (${p.url})`).join("\n")}
ATS Screener Plaintext: ${baseUrl}/u/${profile.username}/ats`;

  const latexSnippet = `\\textbf{${profile.name}} -- ${profile.headline} -- \\href{${baseUrl}/u/${profile.username}}{${baseUrl.replace(/^https?:\/\//, "")}/u/${profile.username}} (${summary.verifiedSolved} verified solved, ${summary.verifiedCount} verified platforms)`;

  const markdownSnippet = `**[${profile.name} - Developer Passport](${baseUrl}/u/${profile.username})**: ${summary.verifiedSolved} problems solved (verified) · ${summary.verifiedCount}/${summary.total} platforms verified`;

  const plainTextSnippet = resumeLine(profile, baseUrl);

  return (
    <div className="dp-container">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="dp-toast" role="status" aria-live="polite">
          <span className="material-symbols-outlined text-sm">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Recruiter Quick Scan Drawer */}
      {showRecruiterScan && (
        <section className="dp-recruiter-drawer" aria-label="Recruiter Quick-Scan Digest">
          <div className="dp-recruiter-header">
            <div className="dp-recruiter-title">
              <span className="dp-pulse-indicator" aria-hidden="true" />
              <div>
                <h2>⚡ Recruiter 10-Second Quick-Scan</h2>
                <p className="dp-sub">High-density summary with zero fluff. Every metric links to source.</p>
              </div>
            </div>
            <div className="dp-recruiter-actions">
              <button
                type="button"
                className="dp-btn dp-btn-primary"
                onClick={() => copyToClipboard(recruiterSummaryText, "Recruiter Notes")}
              >
                <span className="material-symbols-outlined text-sm">content_copy</span>
                Copy for Recruiter Notes
              </button>
              <button
                type="button"
                className="dp-btn dp-btn-outline"
                onClick={() => setShowRecruiterScan(false)}
                title="Collapse drawer"
              >
                Close Scan
              </button>
            </div>
          </div>

          <div className="dp-matrix-wrapper">
            <table className="dp-matrix-table">
              <thead>
                <tr>
                  <th>PLATFORM / SOURCE</th>
                  <th>VERIFIED METRICS & EVIDENCE</th>
                  <th>TRUST STATUS</th>
                  <th>LAST SYNCED</th>
                  <th style={{ textAlign: "right" }}>VERIFIED LINK</th>
                </tr>
              </thead>
              <tbody>
                {profile.platforms.map((e) => (
                  <tr key={e.platform}>
                    <td className="dp-platform-name">
                      <strong>{e.platform}</strong>
                      <span className="dp-sub">@{e.handle}</span>
                    </td>
                    <td>
                      <div>
                        <span className="dp-metric-highlight">
                          {describeMetrics(e) || "Connected profile"}
                        </span>
                        {e.difficultyBreakdown && (
                          <div style={{ fontSize: "0.75rem", color: "var(--dp-text-muted)", marginTop: "2px" }}>
                            {e.difficultyBreakdown.hard} Hard · {e.difficultyBreakdown.medium} Medium · {e.difficultyBreakdown.easy} Easy
                          </div>
                        )}
                        {e.languages && e.languages.length > 0 && (
                          <div style={{ fontSize: "0.72rem", color: "var(--dp-primary)", marginTop: "2px" }}>
                            Top Languages: {e.languages.map((l) => `${l.name} (${l.solved ? `${l.solved} solved` : `${l.percentage}%`})`).join(", ")}
                          </div>
                        )}
                        {e.badges && e.badges.length > 0 && (
                          <div style={{ fontSize: "0.72rem", color: "#fbbf24", marginTop: "2px" }}>
                            5★ Gold Badges: {e.badges.map((b) => b.name).join(", ")}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`stamp ${e.tier}`}>
                        {TIER_LABEL[e.tier]}
                      </span>
                    </td>
                    <td className="dp-time-cell">
                      <time dateTime={e.fetchedAt}>{e.fetchedAt.slice(0, 10)}</time>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <a
                        href={e.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dp-link-out"
                      >
                        Inspect ↗
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Hero Header */}
      <header className="dp-hero">
        <div className="dp-hero-content">
          <div className="dp-avatar-wrapper">
            <div className="dp-avatar" aria-hidden="true">
              {initials}
            </div>
            <div className="dp-avatar-badge" title="Cryptographically Verified Identity">
              <span className="material-symbols-outlined">verified</span>
            </div>
          </div>

          <div className="dp-identity">
            <div className="dp-badge-cluster">
              <span className="dp-protocol-tag">
                <span className="dp-pulse-indicator-small" /> DEVELOPER PASSPORT
              </span>
              <span className="dp-status-pill">
                ● Open to Senior / Staff Roles
              </span>
            </div>

            <h1 className="dp-name">{profile.name}</h1>
            <p className="dp-headline">{profile.headline}</p>

            <div className="dp-quick-actions">
              <button
                type="button"
                className={`dp-btn ${showRecruiterScan ? "dp-btn-active" : "dp-btn-highlight"}`}
                onClick={() => setShowRecruiterScan(!showRecruiterScan)}
              >
                <span className="material-symbols-outlined text-sm">bolt</span>
                {showRecruiterScan ? "Hide Recruiter Scan" : "⚡ Recruiter 10-Second Quick-Scan"}
              </button>

              <button
                type="button"
                className="dp-btn dp-btn-outline"
                onClick={() => copyToClipboard(recruiterSummaryText, "Candidate Summary")}
              >
                <span className="material-symbols-outlined text-sm">content_copy</span>
                Copy Summary for Notes
              </button>

              <a className="dp-btn dp-btn-outline" href={`/u/${profile.username}/ats`}>
                <span className="material-symbols-outlined text-sm">description</span>
                ATS Screener View
              </a>

              <button
                type="button"
                className="dp-btn dp-btn-outline"
                onClick={() => copyToClipboard(plainTextSnippet, "Resume One-Liner")}
              >
                <span className="material-symbols-outlined text-sm">share</span>
                Copy Resume Line
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Executive 10-Second Snapshot KPI Cards */}
      <section className="dp-kpi-grid" aria-label="10-Second Proof Snapshot">
        {kpiCards.map((kpi, idx) => (
          <div className="dp-kpi-card" key={idx}>
            <div className="dp-kpi-header">
              <span className="dp-kpi-label">{kpi.label}</span>
              <span className={`stamp ${kpi.stampClass}`}>{kpi.stampText}</span>
            </div>
            <div className="dp-kpi-num">{kpi.value}</div>
            <div className="dp-kpi-sub">{kpi.subtitle}</div>
            {kpi.foot && <div className="dp-kpi-foot"><span>{kpi.foot}</span></div>}
            {kpi.progressPercent !== undefined && (
              <div className="dp-progress-bar">
                <div className="dp-progress-fill" style={{ width: `${kpi.progressPercent}%` }} />
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Categorized Technical Evidence */}
      <section className="dp-section" aria-labelledby="proof-title">
        <div className="dp-section-header">
          <div>
            <h2 id="proof-title">Technical Proofs & Receipts</h2>
            <p className="dp-sub">Every claim includes live source link, sync timestamp, and honest trust tier.</p>
          </div>

          {/* Category Tabs */}
          <div className="dp-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "all"}
              className={`dp-tab ${activeTab === "all" ? "active" : ""}`}
              onClick={() => setActiveTab("all")}
            >
              All Platforms ({profile.platforms.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "dsa"}
              className={`dp-tab ${activeTab === "dsa" ? "active" : ""}`}
              onClick={() => setActiveTab("dsa")}
            >
              Algorithms & DSA
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "oss"}
              className={`dp-tab ${activeTab === "oss" ? "active" : ""}`}
              onClick={() => setActiveTab("oss")}
            >
              Open Source & Code
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "client"}
              className={`dp-tab ${activeTab === "client" ? "active" : ""}`}
              onClick={() => setActiveTab("client")}
            >
              Client & Freelance
            </button>
          </div>
        </div>

        <div className="dp-proof-grid">
          {filteredPlatforms.map((e) => {
            const totalDiff = e.difficultyBreakdown
              ? e.difficultyBreakdown.easy + e.difficultyBreakdown.medium + e.difficultyBreakdown.hard
              : 0;

            return (
              <article className="dp-proof-card" key={e.platform}>
                <div className="dp-card-top">
                  <div className="dp-card-title">
                    <div className="dp-platform-icon">
                      <span className="material-symbols-outlined">
                        {e.platform.toLowerCase().includes("github")
                          ? "code"
                          : e.platform.toLowerCase().includes("leetcode")
                          ? "terminal"
                          : e.platform.toLowerCase().includes("codeforces")
                          ? "psychology"
                          : "hub"}
                      </span>
                    </div>
                    <div>
                      <h3>{e.platform}</h3>
                      <span className="dp-card-handle">@{e.handle}</span>
                    </div>
                  </div>

                  <span className={`stamp ${e.tier}`}>{TIER_LABEL[e.tier]}</span>
                </div>

                {/* Primary Metric Number */}
                {describeMetrics(e) ? (
                  <div className="dp-metric-callout">{describeMetrics(e)}</div>
                ) : (
                  <div className="dp-metric-placeholder">Connected profile (no raw counters)</div>
                )}

                {/* Rich Difficulty Breakdown (LeetCode / Codeforces) */}
                {e.difficultyBreakdown && totalDiff > 0 && (
                  <div className="dp-difficulty-container">
                    <div className="dp-diff-legend">
                      <span className="dp-diff-item">
                        <span className="dp-diff-dot easy" />
                        <strong>{e.difficultyBreakdown.easy}</strong> Easy (
                        {Math.round((e.difficultyBreakdown.easy / totalDiff) * 100)}%)
                      </span>
                      <span className="dp-diff-item">
                        <span className="dp-diff-dot medium" />
                        <strong>{e.difficultyBreakdown.medium}</strong> Medium (
                        {Math.round((e.difficultyBreakdown.medium / totalDiff) * 100)}%)
                      </span>
                      <span className="dp-diff-item">
                        <span className="dp-diff-dot hard" />
                        <strong>{e.difficultyBreakdown.hard}</strong> Hard (
                        {Math.round((e.difficultyBreakdown.hard / totalDiff) * 100)}%)
                      </span>
                    </div>

                    <div className="dp-difficulty-bar">
                      <div
                        className="dp-diff-segment dp-diff-easy"
                        style={{ width: `${(e.difficultyBreakdown.easy / totalDiff) * 100}%` }}
                        title={`Easy: ${e.difficultyBreakdown.easy}`}
                      />
                      <div
                        className="dp-diff-segment dp-diff-medium"
                        style={{ width: `${(e.difficultyBreakdown.medium / totalDiff) * 100}%` }}
                        title={`Medium: ${e.difficultyBreakdown.medium}`}
                      />
                      <div
                        className="dp-diff-segment dp-diff-hard"
                        style={{ width: `${(e.difficultyBreakdown.hard / totalDiff) * 100}%` }}
                        title={`Hard: ${e.difficultyBreakdown.hard}`}
                      />
                    </div>
                  </div>
                )}

                {/* Language Statistics */}
                {e.languages && e.languages.length > 0 && (
                  <div className="dp-languages-section">
                    <div className="dp-lang-header">
                      <span>LANGUAGE USAGE</span>
                      <span className="dp-top-lang-pill">
                        Top Language: {e.languages[0].name}
                      </span>
                    </div>
                    <div className="dp-lang-chips">
                      {e.languages.map((l) => (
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

                {/* Skill Badges & Star Ratings (HackerRank / Upwork) */}
                {e.badges && e.badges.length > 0 && (
                  <div className="dp-badges-matrix">
                    {e.badges.map((b) => (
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

                {/* Highlights List */}
                {e.highlights && e.highlights.length > 0 && (
                  <div className="dp-highlights-list">
                    {e.highlights.map((h, i) => (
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
                      Synced {e.fetchedAt.slice(0, 10)}
                    </span>
                  </div>
                  <a
                    href={e.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dp-btn dp-btn-xs"
                  >
                    Verify on {e.platform} ↗
                  </a>
                </footer>
              </article>
            );
          })}

          {filteredPlatforms.length === 0 && (
            <div className="dp-empty-category">
              <p>No platforms in this category yet.</p>
            </div>
          )}
        </div>
      </section>

      {/* Add to Resume Snippet Box */}
      <section className="dp-resume-box" aria-label="Add to your resume">
        <div className="dp-resume-header">
          <div>
            <span className="dp-tag">ADD TO YOUR RESUME</span>
            <h3>One link for your resume or job applications</h3>
            <p className="dp-sub">Recruiters can inspect proofs instantly. ATS scanners parse the one-liner cleanly.</p>
          </div>

          <div className="dp-snippet-tabs">
            <button
              type="button"
              className={`dp-pill-btn ${snippetTab === "latex" ? "active" : ""}`}
              onClick={() => setSnippetTab("latex")}
            >
              LaTeX
            </button>
            <button
              type="button"
              className={`dp-pill-btn ${snippetTab === "markdown" ? "active" : ""}`}
              onClick={() => setSnippetTab("markdown")}
            >
              Markdown
            </button>
            <button
              type="button"
              className={`dp-pill-btn ${snippetTab === "text" ? "active" : ""}`}
              onClick={() => setSnippetTab("text")}
            >
              Plain Text
            </button>
          </div>
        </div>

        <div className="dp-code-container">
          <code>
            {snippetTab === "latex" && latexSnippet}
            {snippetTab === "markdown" && markdownSnippet}
            {snippetTab === "text" && plainTextSnippet}
          </code>
          <button
            type="button"
            className="dp-btn dp-btn-primary dp-copy-action"
            onClick={() =>
              copyToClipboard(
                snippetTab === "latex"
                  ? latexSnippet
                  : snippetTab === "markdown"
                  ? markdownSnippet
                  : plainTextSnippet,
                `${snippetTab.toUpperCase()} snippet`
              )
            }
          >
            <span className="material-symbols-outlined text-sm">content_copy</span>
            Copy
          </button>
        </div>
      </section>

      {/* Machine-Readable Passport MRZ Zone */}
      <footer className="dp-footer">
        <div className="dp-mrz" aria-label="Machine Readable Zone">
          {mrz}
        </div>
        <div className="dp-footer-links">
          <a href={`/u/${profile.username}/ats`}>Plain-text ATS screener view</a> ·{" "}
          <a href={`/u/${profile.username}/profile.json`}>Machine-readable JSON</a> ·{" "}
          <a href="/">Developer Passport Protocol</a>
        </div>
      </footer>
    </div>
  );
}
