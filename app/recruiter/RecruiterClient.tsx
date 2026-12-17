"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { Profile } from "../../src/profile/demo";
import { TIER_LABEL, describeMetrics, summarize } from "../../src/profile/render";
import { Icon } from "../components/Icon";

interface Props {
  profiles: Profile[];
  baseUrl: string;
}

export function RecruiterClient({ profiles, baseUrl }: Props) {
  const [query, setQuery] = useState("");
  const [selectedUsernames, setSelectedUsernames] = useState<string[]>(
    profiles.slice(0, 2).map((p) => p.username)
  );
  const [toast, setToast] = useState<string | null>(null);

  const normalizedQuery = useMemo(() => {
    const raw = query.trim().toLowerCase();
    const match = raw.match(/\/u\/([a-z0-9-]+)/);
    return match ? match[1] : raw.replace(/^@/, "");
  }, [query]);

  const filtered = useMemo(() => {
    if (!normalizedQuery) return profiles;
    return profiles.filter(
      (p) =>
        p.username.toLowerCase().includes(normalizedQuery) ||
        p.name.toLowerCase().includes(normalizedQuery) ||
        p.headline.toLowerCase().includes(normalizedQuery) ||
        p.platforms.some((pl) => pl.platform.toLowerCase().includes(normalizedQuery))
    );
  }, [profiles, normalizedQuery]);

  const compared = useMemo(
    () => profiles.filter((p) => selectedUsernames.includes(p.username)),
    [profiles, selectedUsernames]
  );

  const toggleCompare = (username: string) => {
    setSelectedUsernames((prev) => {
      if (prev.includes(username)) return prev.filter((u) => u !== username);
      if (prev.length >= 3) return [...prev.slice(1), username];
      return [...prev, username];
    });
  };

  const copyBrief = async () => {
    if (compared.length === 0) return;
    const text = compared
      .map((p) => {
        const s = summarize(p);
        return `${p.name} (${p.headline}) — ${baseUrl}/u/${p.username}\n  Verified: ${s.verifiedCount}/${s.total} platforms · Solved: ${s.verifiedSolved + s.otherSolved} (${s.verifiedSolved} verified)\n  Sources:\n${p.platforms.map((pl) => `    - ${pl.platform} [${TIER_LABEL[pl.tier]}]: ${describeMetrics(pl) || "Connected"} (${pl.url})`).join("\n")}`;
      })
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(text);
      setToast("Shortlist brief copied to clipboard");
      setTimeout(() => setToast(null), 2600);
    } catch {
      setToast("Could not copy automatically");
      setTimeout(() => setToast(null), 2600);
    }
  };

  return (
    <div className="dp-container">
      {toast && (
        <div className="dp-toast" role="status" aria-live="polite">
          <Icon name="check_circle" size={16} />
          <span>{toast}</span>
        </div>
      )}

      <header className="dp-hero">
        <div className="dp-badge-cluster">
          <span className="dp-protocol-tag">Recruiter &amp; Hiring Manager Workspace</span>
          <span className="dp-status-pill">{profiles.length} public {profiles.length === 1 ? "passport" : "passports"}</span>
        </div>
        <h1 className="dp-name" style={{ fontSize: "clamp(1.6rem, 3.2vw, 2.2rem)" }}>
          Inspect Provenance &amp; Compare Candidates
        </h1>
        <p className="dp-headline" style={{ marginBottom: "1rem" }}>
          Search by candidate name, skill, or paste any <code>/u/&lt;handle&gt;</code> passport link to verify source receipts and compare up to 3 candidates side-by-side.
        </p>

        <div style={{ display: "flex", gap: ".75rem", flexWrap: "wrap", alignItems: "center" }}>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, platform, or paste /u/asha-rao..."
            aria-label="Filter public passports"
            style={{ maxWidth: "26rem", margin: 0 }}
          />
          {compared.length > 0 && (
            <button type="button" className="dp-btn dp-btn-primary" onClick={copyBrief}>
              <Icon name="content_copy" size={16} />
              Export Shortlist Brief ({compared.length})
            </button>
          )}
        </div>
      </header>

      {compared.length > 0 && (
        <section className="dp-recruiter-drawer" aria-label="Side-by-side candidate comparison">
          <div className="dp-recruiter-header">
            <div className="dp-recruiter-title">
              <h2>Side-by-Side Comparison ({compared.length}/3)</h2>
              <p className="dp-sub">Verified counts are separated from self-reported metrics.</p>
            </div>
            <button
              type="button"
              className="dp-btn dp-btn-outline"
              onClick={() => setSelectedUsernames([])}
            >
              Clear selection
            </button>
          </div>

          <div className="dp-matrix-wrapper">
            <table className="dp-matrix-table">
              <thead>
                <tr>
                  <th>CANDIDATE</th>
                  <th>VERIFIED SOURCES</th>
                  <th>PROBLEMS SOLVED</th>
                  <th>TOP LANGUAGES</th>
                  <th>LAST SYNCED</th>
                  <th style={{ textAlign: "right" }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {compared.map((p) => {
                  const s = summarize(p);
                  const langs = Array.from(
                    new Set(p.platforms.flatMap((pl) => pl.languages?.map((l) => l.name) ?? []))
                  ).slice(0, 4);
                  const latest = p.platforms
                    .map((pl) => pl.fetchedAt.slice(0, 10))
                    .sort()
                    .reverse()[0];

                  return (
                    <tr key={p.username}>
                      <td>
                        <strong>{p.name}</strong>
                        <div className="dp-sub" style={{ fontSize: ".76rem" }}>{p.headline}</div>
                      </td>
                      <td>
                        <span className={`stamp ${s.verifiedCount > 0 ? "verified" : "public_unofficial"}`}>
                          {s.verifiedCount} / {s.total} verified
                        </span>
                      </td>
                      <td className="dp-metric-highlight">
                        {s.verifiedSolved + s.otherSolved}
                        {s.verifiedSolved > 0 && (
                          <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: ".76rem" }}>
                            {" "}({s.verifiedSolved} verified)
                          </span>
                        )}
                      </td>
                      <td style={{ fontFamily: "var(--mono)", fontSize: ".76rem", color: "var(--muted)" }}>
                        {langs.length > 0 ? langs.join(", ") : "—"}
                      </td>
                      <td className="dp-time-cell">{latest || "—"}</td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <Link href={`/u/${p.username}?view=recruiter`} className="dp-link-out" style={{ marginRight: ".75rem" }}>
                          Open ↗
                        </Link>
                        <Link href={`/u/${p.username}/ats`} className="dp-link-out">
                          ATS
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="dp-section" aria-label="Public developer passports">
        <div className="dp-section-header">
          <div>
            <h2>Public Passports ({filtered.length})</h2>
            <p className="dp-sub">Only candidates who explicitly enabled public visibility appear here.</p>
          </div>
        </div>

        <div className="dp-proof-grid">
          {filtered.map((p) => {
            const s = summarize(p);
            const isSelected = selectedUsernames.includes(p.username);
            return (
              <article className="dp-proof-card" key={p.username}>
                <div className="dp-card-top">
                  <div>
                    <h3 style={{ fontSize: "1.1rem" }}>{p.name}</h3>
                    <span className="dp-card-handle">/u/{p.username}</span>
                  </div>
                  <button
                    type="button"
                    className={`dp-btn ${isSelected ? "dp-btn-active" : "dp-btn-xs"}`}
                    onClick={() => toggleCompare(p.username)}
                  >
                    {isSelected ? "Selected ✓" : "+ Compare"}
                  </button>
                </div>

                <p className="dp-sub">{p.headline}</p>
                {p.bio && <p className="dp-sub" style={{ fontSize: ".8rem", color: "var(--subtle)" }}>{p.bio}</p>}

                <div style={{ display: "flex", gap: ".4rem", flexWrap: "wrap" }}>
                  {p.platforms.map((pl) => (
                    <span key={pl.platform} className={`stamp ${pl.tier}`}>
                      {pl.platform} · {TIER_LABEL[pl.tier]}
                    </span>
                  ))}
                </div>

                <footer className="dp-card-foot">
                  <span style={{ fontFamily: "var(--mono)", fontSize: ".75rem", color: "var(--muted)" }}>
                    {s.verifiedCount}/{s.total} verified · {s.verifiedSolved + s.otherSolved} solved
                  </span>
                  <div style={{ display: "flex", gap: ".5rem" }}>
                    <Link href={`/u/${p.username}/ats`} className="dp-btn dp-btn-xs">
                      ATS
                    </Link>
                    <Link href={`/u/${p.username}`} className="dp-btn dp-btn-xs">
                      View Passport ↗
                    </Link>
                  </div>
                </footer>
              </article>
            );
          })}

          {filtered.length === 0 && (
            <div className="dp-empty-category">
              No public passports match &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
