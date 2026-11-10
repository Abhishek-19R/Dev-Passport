import type { SyncResult } from "../domain/types";

/** Until ownership of the handle is proven, never show "verified": the user only typed a handle. */
export const withoutOwnershipProof = (r: SyncResult): SyncResult =>
  r.trustTier === "link_only" ? r : { ...r, trustTier: "self_reported" };
