"use client";

import React, { useActionState, useState } from "react";
import { addPlatformAction, type ActionState } from "./actions";
import { Icon } from "../components/Icon";

interface AdapterOption {
  id: string;
  displayName: string;
}

const INITIAL: ActionState = {};

export function DashboardPlatformForm({ adapters }: { adapters: AdapterOption[] }) {
  const [selectedPlatform, setSelectedPlatform] = useState<string>(adapters[0]?.id || "github");
  const [state, formAction, pending] = useActionState(addPlatformAction, INITIAL);

  const isCustom = selectedPlatform === "custom";
  const isHackerRank = selectedPlatform === "hackerrank";

  return (
    <form action={formAction} style={{ display: "grid", gap: "1rem" }}>
      {state.error && (
        <div className="dp-alert dp-alert-error" role="alert">
          {state.error}
        </div>
      )}
      {state.ok && state.message && (
        <div className="dp-alert dp-alert-ok" role="status">
          <Icon name="check_circle" size={15} />
          <span>{state.message}</span>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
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
            <option value="custom">Custom Platform (Upwork, Kaggle, Portfolio, etc.)</option>
          </select>
        </div>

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

        <div>
          <label style={{ fontSize: ".75rem", fontFamily: "var(--dp-font-mono)", color: "var(--dp-text-muted)", display: "block", marginBottom: ".3rem" }}>
            {isCustom ? "DISPLAY HANDLE" : "USERNAME / HANDLE"}
          </label>
          <input
            name="handle"
            required
            placeholder="e.g. asharao-dev"
            maxLength={40}
          />
        </div>

        {isHackerRank && (
          <div style={{ gridColumn: "1 / -1", background: "var(--dp-surface-2)", padding: "1rem", borderRadius: "0.6rem", border: "1px solid var(--dp-border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".6rem", flexWrap: "wrap", gap: ".5rem" }}>
              <label style={{ fontSize: ".75rem", fontFamily: "var(--dp-font-mono)", color: "var(--dp-primary)", fontWeight: 700, letterSpacing: ".05em" }}>
                HACKERRANK 5-STAR (GOLD) LANGUAGE BADGES (FALLBACK)
              </label>
              <span style={{ fontSize: ".72rem", color: "var(--dp-text-muted)", fontFamily: "var(--dp-font-mono)" }}>
                Used only if live badge sync returns empty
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
                    background: "var(--dp-surface-1)",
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
                  />
                  <span>{lang}</span>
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
        <button className="dp-btn dp-btn-primary" style={{ padding: ".65rem 1.3rem" }} type="submit" disabled={pending}>
          <Icon name="add_circle" size={16} />
          {pending ? "Syncing..." : isCustom ? "Add Custom Platform" : "Add & Sync Platform"}
        </button>
      </div>
    </form>
  );
}
