"use client";

import React, { useState } from "react";
import type { SkillBadge } from "../../src/profile/demo";

interface BadgeListProps {
  badges: SkillBadge[];
  initialLimit?: number;
}

export function BadgeList({ badges, initialLimit = 3 }: BadgeListProps) {
  const [expanded, setExpanded] = useState(false);

  if (badges.length === 0) return null;

  const hasMore = badges.length > initialLimit;
  const visible = expanded || !hasMore ? badges : badges.slice(0, initialLimit);

  return (
    <div className="dp-badges-matrix">
      {visible.map((b) => {
        const isStarOnly =
          !b.label ||
          b.label.includes("★") ||
          b.label.toLowerCase().includes("star") ||
          b.label.toLowerCase().includes("gold");

        const text = isStarOnly
          ? b.stars >= b.maxStars || b.stars === 5
            ? "5-Star Gold"
            : `${b.stars}-Star`
          : b.label!;

        return (
          <div className="dp-badge-row" key={b.name}>
            <span className="dp-badge-skill">{b.name}</span>
            <span className="dp-badge-label dp-badge-label-lg">{text}</span>
          </div>
        );
      })}

      {hasMore && (
        <button
          type="button"
          className="dp-badge-toggle"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show fewer badges" : `Show all ${badges.length} badges`}
        </button>
      )}
    </div>
  );
}
