import type { Profile } from "../profile/demo";

export interface JobSignals {
  roleQuery: string;
  skills: string[];
  location: string;
  hasFreelance: boolean;
}

const STOP_WORDS = new Set([
  "and", "or", "the", "a", "an", "in", "at", "for", "of", "to", "with",
  "engineer", "developer", "programmer", "software", "senior", "junior",
  "lead", "staff", "principal", "full", "stack", "fullstack", "systems",
]);

/** Extracts role, language, and domain signals from a developer's Passport for AI job matching. */
export function extractJobSignals(profile: Profile): JobSignals {
  const skillSet = new Map<string, string>();
  const addSkill = (raw: string) => {
    const clean = raw.trim();
    if (!clean || clean.length > 30) return;
    const key = clean.toLowerCase();
    if (!skillSet.has(key)) skillSet.set(key, clean);
  };

  for (const p of profile.platforms) {
    for (const l of p.languages ?? []) addSkill(l.name);
    for (const b of p.badges ?? []) {
      const token = b.name.split(/\s+/)[0];
      if (token && !STOP_WORDS.has(token.toLowerCase())) addSkill(b.name);
    }
  }

  for (const word of profile.headline.split(/[\s,·/|&]+/)) {
    const clean = word.replace(/[^a-zA-Z0-9+#.-]/g, "");
    if (clean.length >= 2 && !STOP_WORDS.has(clean.toLowerCase())) {
      addSkill(clean);
    }
  }

  const hasFreelance = profile.platforms.some((p) => {
    const n = p.platform.toLowerCase();
    return n.includes("upwork") || n.includes("fiverr") || n.includes("toptal") || n.includes("contra");
  });

  return {
    roleQuery: profile.headline || "Software Engineer",
    skills: Array.from(skillSet.values()).slice(0, 8),
    location: profile.location || "Remote",
    hasFreelance,
  };
}
