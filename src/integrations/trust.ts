import type { SyncResult } from "../domain/types";

/**
 * Until ownership of the handle is proven via OAuth or a signed challenge,
 * API-fetched public stats are stamped "public_unofficial" (Public data) rather
 * than "verified". Link-only and manually typed entries keep their lower tier.
 */
export const withoutOwnershipProof = (r: SyncResult): SyncResult =>
  r.trustTier === "link_only" || r.trustTier === "self_reported"
    ? r
    : { ...r, trustTier: "public_unofficial" };
