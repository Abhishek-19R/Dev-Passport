"use client";

import React, { useEffect, useState } from "react";
import type { Profile } from "../../../src/profile/demo";
import { TIER_LABEL, describeMetrics, resumeLine, summarize } from "../../../src/profile/render";
import { Icon } from "../../components/Icon";
import { BadgeList } from "../../components/BadgeList";

interface Props {
  profile: Profile;
  baseUrl: string;
  initials: string;
  mrz?: string;
  initialRecruiterMode?: boolean;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export function ProfileClient({ profile, baseUrl, initials, initialRecruiterMode = false }: Props) {
  const [showRecruiterScan, setShowRecruiterScan] = useState(initialRecruiterMode);
  const [activeTab, setActiveTab] = useState<"all" | "dsa" | "oss" | "client">("all");
  const [snippetTab, setSnippetTab] = useState<"latex" | "markdown" | "text">("latex");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [origin, setOrigin] = useState<string>(baseUrl);

  useEffect(() => {
    const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
    if (envUrl) {
      setOrigin(envUrl.replace(/\/+$/, ""));
    } else if (typeof window !== "undefined" && window.location?.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  const isSampleProfile = profile.username === "asha-rao";
  const summary = summarize(profile);
  const totalSolved = summary.verifiedSolved + summary.otherSolved;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2600);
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
      showToast(`${label} copied to clipboard`);
    } catch {
      showToast("Failed to copy. Please copy manually.");
    }
  };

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

  const ghPlatform = profile.platforms.find((p) => p.platform.toLowerCase().includes("github"));
  const cfPlatform = profile.platforms.find((p) => p.platform.toLowerCase().includes("codeforces"));

  const coreStack = Array.from(
    new Set(profile.platforms.flatMap((p) => p.languages?.map((l) => l.name) ?? []))
  ).slice(0, 5);

  const recruiterSummaryText = `Candidate: ${profile.name} (${profile.headline})
Developer Passport: ${origin}/u/${profile.username}
- Algorithmic Proof: ${totalSolved} solved${summary.verifiedCount > 0 ? ` (${summary.verifiedSolved} verified via API)` : " (self-reported)"} across ${summary.total} platforms${coreStack.length > 0 ? `\n- Core Stack: ${coreStack.join(", ")}` : ""}
- Evidence:
${profile.platforms.map((p) => `  * ${p.platform} [${TIER_LABEL[p.tier]}]: ${describeMetrics(p) || "Profile Connected"} (${p.url})`).join("\n")}
ATS Screener Plaintext: ${origin}/u/${profile.username}/ats`;

  const latexSnippet = `\\textbf{${profile.name}} -- ${profile.headline} -- \\href{${origin}/u/${profile.username}}{${origin.replace(/^https?:\/\//, "")}/u/${profile.username}} (${summary.verifiedSolved} verified solved, ${summary.verifiedCount} verified platforms)`;
  const markdownSnippet = `**[${profile.name} - Developer Passport](${origin}/u/${profile.username})**: ${summary.verifiedSolved} problems solved (verified) · ${summary.verifiedCount}/${summary.total} platforms verified`;
  const plainTextSnippet = resumeLine(profile, origin);

  const handleSampleLinkClick = (ev: React.MouseEvent<HTMLAnchorElement>, url: string) => {
    if (!isSampleProfile) return;
    ev.preventDefault();
    showToast(`Illustrative sample link (${url}) — sign in to connect live accounts`);
  };

  return (
    <div className="dp-container">
      {toastMessage && (
        <div className="dp-toast" role="status" aria-live="polite">
          <Icon name="check_circle" size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Candidate Hero Header ALWAYS First */}
      <header className="dp-hero">
        <div className="dp-hero-content">
          <div className="dp-avatar-wrapper">
            <div className="dp-avatar" aria-hidden="true">
              {initials}
            </div>
            {summary.verifiedCount > 0 && (
              <div className="dp-avatar-badge" title="Verified Sources Connected">
                <Icon name="verified" size={14} />
              </div>
            )}
          </div>

          <div className="dp-identity">
            <div className="dp-badge-cluster">
              <span className="dp-protocol-tag">Developer Passport</span>
              {summary.verifiedCount > 0 && (
                <span className="dp-status-pill">
                  {summary.verifiedCount} of {summary.total} verified
                </span>
              )}
              {profile.availability && profile.availability !== "not_looking" && (
                <span className="dp-status-pill" style={{ background: "var(--accent-soft)", color: "var(--accent)", borderColor: "#bfdbfe" }}>
                  {profile.availability === "open" ? "Open to roles" : "Open to select roles"}
                </span>
              )}
              {profile.location && (
                <span className="dp-protocol-tag" style={{ textTransform: "none", letterSpacing: 0 }}>
                  · {profile.location}
                </span>
              )}
            </div>

            <h1 className="dp-name">{profile.name}</h1>
            <p className="dp-headline">{profile.headline}</p>
            {profile.bio && (
              <p className="dp-sub" style={{ marginBottom: "1rem", maxWidth: "46rem" }}>
                {profile.bio}
              </p>
            )}

            <div className="dp-quick-actions">
              <button
                type="button"
                className={`dp-btn ${showRecruiterScan ? "dp-btn-active" : "dp-btn-primary"}`}
                onClick={() => setShowRecruiterScan(!showRecruiterScan)}
              >
                <Icon name="bolt" size={16} />
                {showRecruiterScan ? "Hide Recruiter Scan" : "Recruiter Quick-Scan"}
              </button>

              <button
                type="button"
                className="dp-btn dp-btn-outline"
                onClick={() => copyToClipboard(plainTextSnippet, "Resume One-Liner")}
              >
                <Icon name="content_copy" size={16} />
                Copy Resume Line
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Recruiter Quick-Scan Drawer (opens cleanly BELOW the hero) */}
      {showRecruiterScan && (
        <section className="dp-recruiter-drawer" aria-label="Recruiter Quick-Scan Digest">
          <div className="dp-recruiter-header">
            <div className="dp-recruiter-title">
              <h2>Recruiter 10-Second Quick-Scan</h2>
              <p className="dp-sub">Condensed verification matrix. Every metric links directly to source.</p>
            </div>
            <div className="dp-recruiter-actions">
              <button
                type="button"
                className="dp-btn dp-btn-primary"
                onClick={() => copyToClipboard(recruiterSummaryText, "Recruiter Notes")}
              >
                <Icon name="content_copy" size={16} />
                Copy Notes
              </button>
              <button
                type="button"
                className="dp-btn dp-btn-outline"
                onClick={() => setShowRecruiterScan(false)}
              >
                Close
              </button>
            </div>
          </div>

          <div className="dp-matrix-wrapper">
            <table className="dp-matrix-table">
              <thead>
                <tr>
                  <th>PLATFORM</th>
                  <th>KEY EVIDENCE</th>
                  <th>TRUST TIER</th>
                  <th>LAST SYNCED</th>
                  <th style={{ textAlign: "right" }}>SOURCE</th>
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
                      <span className="dp-metric-highlight">
                        {describeMetrics(e) || "Connected profile"}
                      </span>
                      {e.difficultyBreakdown && (
                        <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: "2px" }}>
                          {e.difficultyBreakdown.hard} Hard · {e.difficultyBreakdown.medium} Medium · {e.difficultyBreakdown.easy} Easy
                        </div>
                      )}
                      {e.badges && e.badges.length > 0 && (
                        <div style={{ fontSize: "0.75rem", color: "var(--warn)", marginTop: "2px" }}>
                          5★ Badges: {e.badges.map((b) => b.name).join(", ")}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: ".4rem", flexWrap: "wrap" }}>
                    {e.ownerVerified && e.tier !== "verified" && (
                      <span className="stamp verified" title="Account ownership proven via challenge code">
                        Owner proven
                      </span>
                    )}
                    <span className={`stamp ${e.tier}`}>{TIER_LABEL[e.tier]}</span>
                  </div>
                    </td>
                    <td className="dp-time-cell">
                      <time dateTime={e.fetchedAt}>{formatDate(e.fetchedAt)}</time>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <a
                        href={e.url}
                        target={isSampleProfile ? undefined : "_blank"}
                        rel={isSampleProfile ? undefined : "noopener noreferrer"}
                        className="dp-link-out"
                        title={isSampleProfile ? "Illustrative sample link" : `Inspect ${e.platform}`}
                        onClick={(ev) => handleSampleLinkClick(ev, e.url)}
                      >
                        {isSampleProfile ? "Sample link ↗" : "Inspect ↗"}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 3. Concise 1-Row Summary Strip (no duplicated platform card copy) */}
      <section className="dp-summary-strip" aria-label="Profile Summary">
        <div className="dp-summary-cell">
          <span className="dp-summary-label">Verified Sources</span>
          <span className="dp-summary-value">
            {summary.verifiedCount} / {summary.total}
          </span>
          <span className="dp-summary-note">API-backed accounts</span>
        </div>

        {totalSolved > 0 && (
          <div className="dp-summary-cell">
            <span className="dp-summary-label">Problems Solved</span>
            <span className="dp-summary-value">{totalSolved}</span>
            <span className="dp-summary-note">
              {summary.verifiedSolved > 0
                ? `${summary.verifiedSolved} verified${summary.otherSolved > 0 ? ` · ${summary.otherSolved} self-reported` : ""}`
                : "Across coding platforms"}
            </span>
          </div>
        )}

        {ghPlatform && ghPlatform.metrics.publicRepos !== undefined && (
          <div className="dp-summary-cell">
            <span className="dp-summary-label">Public Repos</span>
            <span className="dp-summary-value">{ghPlatform.metrics.publicRepos}</span>
            <span className="dp-summary-note">
              {ghPlatform.metrics.followers !== undefined ? `${ghPlatform.metrics.followers} followers` : "GitHub"}
            </span>
          </div>
        )}

        {cfPlatform && cfPlatform.metrics.rating !== undefined && (
          <div className="dp-summary-cell">
            <span className="dp-summary-label">Codeforces Rating</span>
            <span className="dp-summary-value">{cfPlatform.metrics.rating}</span>
            <span className="dp-summary-note">Competitive programming</span>
          </div>
        )}
      </section>

      {/* 4. Connected Profiles */}
      <section className="dp-section" aria-labelledby="proof-title">
        <div className="dp-section-header">
          <div>
            <h2 id="proof-title">Connected Profiles</h2>
            <p className="dp-sub">Every claim links to its original source with sync date and trust tier.</p>
          </div>

          <div className="dp-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "all"}
              className={`dp-tab ${activeTab === "all" ? "active" : ""}`}
              onClick={() => setActiveTab("all")}
            >
              All ({profile.platforms.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "dsa"}
              className={`dp-tab ${activeTab === "dsa" ? "active" : ""}`}
              onClick={() => setActiveTab("dsa")}
            >
              Algorithms
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "oss"}
              className={`dp-tab ${activeTab === "oss" ? "active" : ""}`}
              onClick={() => setActiveTab("oss")}
            >
              Open Source
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "client"}
              className={`dp-tab ${activeTab === "client" ? "active" : ""}`}
              onClick={() => setActiveTab("client")}
            >
              Freelance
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
                    <div
                      className={`dp-platform-icon ${
                        e.platform.toLowerCase().includes("github")
                          ? "is-github"
                          : e.platform.toLowerCase().includes("leetcode")
                          ? "is-leetcode"
                          : e.platform.toLowerCase().includes("hackerrank")
                          ? "is-hackerrank"
                          : e.platform.toLowerCase().includes("codeforces")
                          ? "is-codeforces"
                          : e.platform.toLowerCase().includes("upwork")
                          ? "is-upwork"
                          : ""
                      }`}
                    >
                      <Icon
                        name={
                          e.platform.toLowerCase().includes("github")
                            ? "github"
                            : e.platform.toLowerCase().includes("leetcode")
                            ? "leetcode"
                            : e.platform.toLowerCase().includes("hackerrank")
                            ? "hackerrank"
                            : e.platform.toLowerCase().includes("codeforces")
                            ? "codeforces"
                            : e.platform.toLowerCase().includes("upwork")
                            ? "upwork"
                            : "hub"
                        }
                        size={20}
                      />
                    </div>
                    <div>
                      <h3>{e.platform}</h3>
                      <span className="dp-card-handle">@{e.handle}</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: ".4rem", flexWrap: "wrap" }}>
                    {e.ownerVerified && e.tier !== "verified" && (
                      <span className="stamp verified" title="Account ownership proven via challenge code">
                        Owner proven
                      </span>
                    )}
                    <span className={`stamp ${e.tier}`}>{TIER_LABEL[e.tier]}</span>
                  </div>
                </div>

                {describeMetrics(e) ? (
                  <div className="dp-metric-callout">{describeMetrics(e)}</div>
                ) : (
                  <div className="dp-metric-placeholder">Connected profile</div>
                )}

                {e.difficultyBreakdown && totalDiff > 0 && (
                  <div className="dp-difficulty-container">
                    <div className="dp-diff-legend">
                      <span className="dp-diff-item">
                        <span className="dp-diff-dot easy" />
                        <strong>{e.difficultyBreakdown.easy}</strong> Easy ({Math.round((e.difficultyBreakdown.easy / totalDiff) * 100)}%)
                      </span>
                      <span className="dp-diff-item">
                        <span className="dp-diff-dot medium" />
                        <strong>{e.difficultyBreakdown.medium}</strong> Medium ({Math.round((e.difficultyBreakdown.medium / totalDiff) * 100)}%)
                      </span>
                      <span className="dp-diff-item">
                        <span className="dp-diff-dot hard" />
                        <strong>{e.difficultyBreakdown.hard}</strong> Hard ({Math.round((e.difficultyBreakdown.hard / totalDiff) * 100)}%)
                      </span>
                    </div>
                    <div className="dp-difficulty-bar">
                      <div
                        className="dp-diff-segment dp-diff-easy"
                        style={{ width: `${(e.difficultyBreakdown.easy / totalDiff) * 100}%` }}
                      />
                      <div
                        className="dp-diff-segment dp-diff-medium"
                        style={{ width: `${(e.difficultyBreakdown.medium / totalDiff) * 100}%` }}
                      />
                      <div
                        className="dp-diff-segment dp-diff-hard"
                        style={{ width: `${(e.difficultyBreakdown.hard / totalDiff) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {e.languages && e.languages.length > 0 && (
                  <div className="dp-languages-section">
                    <div className="dp-lang-header">
                      <span>LANGUAGES</span>
                      <span className="dp-top-lang-pill">Top: {e.languages[0].name}</span>
                    </div>
                    <div className="dp-lang-chips">
                      {e.languages.map((l) => (
                        <span className="dp-lang-chip" key={l.name}>
                          {l.name}
                          <strong>{l.solved ? `· ${l.solved}` : `· ${l.percentage}%`}</strong>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {e.badges && e.badges.length > 0 && <BadgeList badges={e.badges} />}

                {(() => {
                  const filteredHighlights = (e.highlights ?? []).filter(
                    (h) => !(e.badges && e.badges.length > 0 && (h.includes("★") || h.toLowerCase().includes("badge")))
                  );
                  return filteredHighlights.length > 0 ? (
                    <div className="dp-highlights-list">
                      {filteredHighlights.map((h, i) => (
                        <div className="dp-highlight-item" key={i}>
                          <Icon name="check_circle" size={15} style={{ color: "var(--ok)", marginTop: "2px" }} />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  ) : null;
                })()}

                <footer className="dp-card-foot">
                  <div className="dp-provenance-info">
                    <span className="dp-time">
                      Synced {formatDate(e.fetchedAt)}
                    </span>
                  </div>
                  <a
                    href={e.url}
                    target={isSampleProfile ? undefined : "_blank"}
                    rel={isSampleProfile ? undefined : "noopener noreferrer"}
                    className="dp-btn dp-btn-xs"
                    title={isSampleProfile ? "Illustrative sample link" : `Inspect ${e.platform}`}
                    onClick={(ev) => handleSampleLinkClick(ev, e.url)}
                  >
                    {isSampleProfile ? "Sample link ↗" : "Inspect ↗"}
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

      {/* 5. Add to Resume Snippet Box */}
      <section className="dp-resume-box" aria-label="Add to your resume">
        <div className="dp-resume-header">
          <div>
            <span className="dp-tag">ADD TO YOUR RESUME</span>
            <h3>One link for your resume or job applications</h3>
            <p className="dp-sub">Recruiters inspect proofs in one click; ATS screeners parse the one-liner cleanly.</p>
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
            <Icon name="content_copy" size={16} />
            Copy
          </button>
        </div>
      </section>

      {/* 6. Clean Provenance Footer */}
      <footer className="dp-footer">
        <div className="dp-footer-links">
          <a href={`/u/${profile.username}/ats`}>Plain-text ATS screener view</a> ·{" "}
          <a href={`/u/${profile.username}/profile.json`}>Machine-readable JSON</a> ·{" "}
          <a href="/">Developer Passport</a>
        </div>
      </footer>
    </div>
  );
}
