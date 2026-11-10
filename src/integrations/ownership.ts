import { randomBytes } from "node:crypto";

/** One-time code the user temporarily puts in a public profile field (e.g. display name). */
export const newChallenge = () => `dp-${randomBytes(5).toString("hex")}`;
export const checkOwnership = (hint: string | undefined, code: string) =>
  !!hint && /^dp-[0-9a-f]{10}$/.test(code) && hint.toLowerCase().includes(code);
