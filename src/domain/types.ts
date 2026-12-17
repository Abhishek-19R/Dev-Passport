/** How much a stat can be trusted. Shown as a stamp on the public profile. */
export type TrustTier =
  | "verified"          // official API/OAuth and ownership proven
  | "public_unofficial" // public data from an unofficial source; ownership may be proven
  | "self_reported"     // typed in by the user
  | "link_only";        // we only link to the original profile

export interface PlatformLanguage {
  name: string;
  solved?: number;
  percentage?: number;
}

export interface PlatformBadge {
  name: string;
  stars: number;
  maxStars: number;
  label?: string;
}

export interface PlatformStats {
  /** Normalized, platform-neutral key/value pairs, e.g. { problemsSolved: 412 } */
  metrics: Record<string, number>;
  /** True when the source returned less than the full data set. */
  partial: boolean;
  /** Public display text from the source, used only for ownership challenges. Never rendered unescaped. */
  ownerHint?: string;
  /** Real languages fetched from the platform */
  languages?: PlatformLanguage[];
  /** Real skill badges or stars fetched from the platform */
  badges?: PlatformBadge[];
}

export interface SyncResult {
  status: "ok" | "stale" | "error";
  stats: PlatformStats | null;
  /** Provenance: where the data came from and when. */
  sourceUrl: string;
  fetchedAt: string; // ISO 8601
  trustTier: TrustTier;
  /** Optional one-time challenge code for proving account ownership */
  ownershipChallenge?: string;
  /** True once ownership of this handle has been proven via OAuth or challenge */
  ownerVerified?: boolean;
  error?: string;
}
