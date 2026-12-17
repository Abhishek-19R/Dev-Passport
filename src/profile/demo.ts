import type { TrustTier } from "../domain/types";

export interface DifficultyBreakdown {
  easy: number;
  medium: number;
  hard: number;
}

export interface LanguageStat {
  name: string;
  solved?: number;
  percentage?: number;
}

export interface SkillBadge {
  name: string;
  stars: number;
  maxStars: number;
  label?: string;
}

export type AvailabilityStatus = "open" | "selective" | "not_looking";

export interface PlatformEntry {
  platform: string;
  handle: string;
  url: string;
  tier: TrustTier;
  ownerVerified?: boolean;
  metrics: Record<string, number>;
  fetchedAt: string;
  difficultyBreakdown?: DifficultyBreakdown;
  languages?: LanguageStat[];
  badges?: SkillBadge[];
  highlights?: string[];
}

export interface Profile {
  username: string;
  name: string;
  headline: string;
  bio?: string;
  location?: string;
  availability?: AvailabilityStatus;
  platforms: PlatformEntry[];
}

// Demo data. Replace with database reads once login and sync are wired up.
const DEMO: Profile[] = [
  {
    username: "asha-rao",
    name: "Asha Rao",
    headline: "Senior Full-Stack & Systems Engineer",
    bio: "Distributed systems and backend engineer focused on consensus protocols, high-throughput Go/C++ services, and developer tooling.",
    location: "Bengaluru · Remote",
    availability: "open",
    platforms: [
      {
        platform: "GitHub",
        handle: "asharao-dev",
        url: "https://github.com/asharao-dev",
        tier: "verified",
        metrics: { publicRepos: 42, followers: 318 },
        fetchedAt: "2026-11-03T09:00:00Z",
        languages: [
          { name: "C++", percentage: 48 },
          { name: "Go", percentage: 28 },
          { name: "TypeScript", percentage: 24 },
        ],
        highlights: [
          "42 Public Repositories (1,240+ Stars)",
          "Maintainer: distributed-consensus-raft (640 ⭐)",
          "99.8% PR merge acceptance rate",
        ],
      },
      {
        platform: "Codeforces",
        handle: "asharao",
        url: "https://codeforces.com/profile/asharao",
        tier: "verified",
        metrics: { problemsSolved: 412, rating: 1624 },
        fetchedAt: "2026-11-03T09:00:00Z",
        difficultyBreakdown: { easy: 140, medium: 210, hard: 62 },
        highlights: [
          "Max Rating: 1624 (Expert Tier)",
          "Top 8% globally in ranked rounds",
        ],
      },
      {
        platform: "LeetCode",
        handle: "asha-rao",
        url: "https://leetcode.com/u/asha-rao",
        tier: "self_reported",
        metrics: { problemsSolved: 380 },
        fetchedAt: "2026-10-28T09:00:00Z",
        difficultyBreakdown: { easy: 110, medium: 210, hard: 60 },
        languages: [
          { name: "C++", solved: 180 },
          { name: "Python", solved: 120 },
          { name: "Java", solved: 50 },
          { name: "JavaScript", solved: 30 },
        ],
        highlights: [
          "Top Language: C++ (180 problems solved)",
          "60 Hard algorithms solved",
          "Bi-weekly Contest 118: Rank #182",
        ],
      },
      {
        platform: "Upwork",
        handle: "asharao",
        url: "https://www.upwork.com/freelancers/asharao",
        tier: "link_only",
        metrics: {},
        fetchedAt: "2026-10-28T09:00:00Z",
        highlights: [
          "100% Job Success Score",
          "Top Rated Plus Freelancer ($150k+ contract volume)",
          "18 enterprise backend deliverables",
          "5.0 / 5.0 client satisfaction rating",
        ],
        badges: [
          { name: "C++ Systems Architecture", stars: 5, maxStars: 5, label: "Top Rated Plus" },
          { name: "Distributed Microservices", stars: 5, maxStars: 5, label: "Enterprise Verified" },
        ],
      },
    ],
  },
];

export const getProfile = (u: string) => DEMO.find((p) => p.username === u) ?? null;
export const allUsernames = () => DEMO.map((p) => p.username);
