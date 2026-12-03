"use client";

import React, { useState } from "react";
import { addPlatform } from "./actions";
import { Icon } from "../components/Icon";

interface AdapterOption {
  id: string;
  displayName: string;
}

export function DashboardPlatformForm({ adapters }: { adapters: AdapterOption[] }) {
  const [selectedPlatform, setSelectedPlatform] = useState<string>(adapters[0]?.id || "github");

  const isCustom = selectedPlatform === "custom";
  const isHackerRank = selectedPlatform === "hackerrank";

  return (
    <form action={addPlatform} style={{ display: "grid", gap: "1rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
        {/* Platform Selector */}
        <div>
          <label style={{ fontSize: ".75rem", fontFamily: "var(--dp-font-mono)", color: "var(--dp-text-muted)", display: "block", marginBottom: ".3rem" }}>
            SELECT PLATFORM
          </label>
          <select
            name="platform"
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value)}
          >
            {adapters.map((a) => (
              <option key={a.id} value={a.id}>
                {a.displayName} (Auto-sync)
              </option>
            ))}
            <option value="custom">⚡ Custom Platform (Upwork, Kaggle, Portfolio, etc.)</option>
          </select>
        </div>

        {/* If Custom Platform: Custom Name */}
        {isCustom && (
          <div>
            <label style={{ fontSize: ".75rem", fontFamily: "var(--dp-font-mono)", color: "var(--dp-text-muted)", display: "block", marginBottom: ".3rem" }}>
              PLATFORM NAME
            </label>
            <input
              name="customName"
              required={isCustom}
              placeholder="e.g. Upwork, Kaggle, GitLab, Substack"
              maxLength={40}
            />
          </div>
        )}

        {/* If Custom Platform: Custom URL */}
        {isCustom && (
          <div>
            <label style={{ fontSize: ".75rem", fontFamily: "var(--dp-font-mono)", color: "var(--dp-text-muted)", display: "block", marginBottom: ".3rem" }}>
              PUBLIC PROFILE URL
            </label>
            <input
              name="customUrl"
              type="url"
              required={isCustom}
              placeholder="https://www.upwork.com/freelancers/~..."
            />
          </div>
        )}

        {/* Username / Handle */}
        <div>
          <label style={{ fontSize: ".75rem", fontFamily: "var(--dp-font-mono)", color: "var(--dp-text-muted)", display: "block", marginBottom: ".3rem" }}>
            {isCustom ? "DISPLAY HANDLE" : "USERNAME / HANDLE"}
          </label>
          <input
            name="handle"
            required
            placeholder={isCustom ? "e.g. asharao-dev" : "e.g. asharao-dev"}
            maxLength={40}
          />
        </div>

        {/* HackerRank 5-Star Language Badges */}
        {isHackerRank && (
          <div style={{ gridColumn: "1 / -1", background: "var(--dp-surface-2)", padding: "1rem", borderRadius: "0.6rem", border: "1px solid var(--dp-border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".6rem", flexWrap: "wrap", gap: ".5rem" }}>
              <label style={{ fontSize: ".75rem", fontFamily: "var(--dp-font-mono)", color: "var(--dp-primary)", fontWeight: 700, letterSpacing: ".05em" }}>
                ★ HACKERRANK 5-STAR (GOLD) LANGUAGE BADGES
              </label>
              <span style={{ fontSize: ".72rem", color: "var(--dp-text-muted)", fontFamily: "var(--dp-font-mono)" }}>
                Select all languages where you earned 5 Stars (Gold)
              </span>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem", marginBottom: ".75rem" }}>
              {["Python", "C++", "Java", "Problem Solving", "SQL", "C", "JavaScript", "Ruby"].map((lang) => (
                <label
                  key={lang}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: ".4rem",
                    padding: ".35rem .75rem",
                    borderRadius: "999px",
                    background: "var(--dp-surface-3)",
                    border: "1px solid var(--dp-border)",
                    cursor: "pointer",
                    fontFamily: "var(--dp-font-mono)",
                    fontSize: ".78rem",
                    color: "var(--dp-text)",
                  }}
                >
                  <input
                    type="checkbox"
                    name="hrLanguage"
                    value={lang}
                    defaultChecked={lang === "Python" || lang === "C++"}
                    style={{ accentColor: "var(--dp-primary)" }}
                  />
                  <span>{lang} (5★)</span>
                </label>
              ))}
            </div>

            <div>
              <label style={{ fontSize: ".72rem", fontFamily: "var(--dp-font-mono)", color: "var(--dp-text-muted)", display: "block", marginBottom: ".25rem" }}>
                ADD OTHER 5-STAR LANGUAGES OR DOMAINS (COMMA-SEPARATED)
              </label>
              <input
                name="hrCustom"
                placeholder="e.g. Go, Kotlin, Linux Shell, Data Structures"
                maxLength={100}
                style={{ fontSize: ".85rem", padding: ".55rem .75rem" }}
              />
            </div>
          </div>
        )}

        {/* Custom Highlight */}
        {isCustom && (
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={{ fontSize: ".75rem", fontFamily: "var(--dp-font-mono)", color: "var(--dp-text-muted)", display: "block", marginBottom: ".3rem" }}>
              KEY HIGHLIGHT / CREDENTIAL BADGE
            </label>
            <input
              name="highlight"
              placeholder="e.g. 100% Job Success · Top Rated Plus ($150k+ earned) · 18 Enterprise Engagements"
              maxLength={120}
            />
          </div>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: ".4rem" }}>
        <button className="dp-btn dp-btn-primary" style={{ padding: ".7rem 1.4rem" }} type="submit">
          <Icon name="add_circle" size={16} />
          {isCustom ? "Add Custom Platform" : "Add & Sync Platform"}
        </button>
      </div>
    </form>
  );
}

