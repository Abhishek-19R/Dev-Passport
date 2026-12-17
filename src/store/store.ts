import { promises as fs } from "node:fs";
import path from "node:path";
import type { SyncResult } from "../domain/types";
import { allUsernames, type AvailabilityStatus, type SkillBadge, type LanguageStat } from "../profile/demo";

// DEV STORE: a JSON file so you can test without a database. Swap for Postgres (see db/migrations) before launch.
export interface Connection { displayName: string; handle: string; result: SyncResult; highlights?: string[]; badges?: SkillBadge[]; languages?: LanguageStat[] }
export interface UserRecord {
  id: string;
  username: string;
  name: string;
  headline?: string;
  bio?: string;
  location?: string;
  availability?: AvailabilityStatus;
  isPublic: boolean;
  connections: Record<string, Connection>;
}
type Db = { users: Record<string, UserRecord> };

const RESERVED_USERNAMES = new Set(["api", "login", "dashboard", "recruiter", "admin", "u", "robots.txt", "sitemap.xml"]);

const file = () => process.env.DP_STORE_PATH ?? path.join(process.cwd(), "data", "dev-store.json");
let chain: Promise<unknown> = Promise.resolve();
const read = async (): Promise<Db> => { try { return JSON.parse(await fs.readFile(file(), "utf8")); } catch { return { users: {} }; } };

/** Serializes read-modify-write so two requests cannot overwrite each other. */
function update<T>(fn: (db: Db) => T): Promise<T> {
  const run = chain.then(async () => {
    const db = await read(); const out = fn(db);
    await fs.mkdir(path.dirname(file()), { recursive: true });
    await fs.writeFile(file(), JSON.stringify(db, null, 2));
    return out;
  });
  chain = run.catch(() => undefined);
  return run;
}

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || "user";

export const getUserById = async (id: string) => (await read()).users[id] ?? null;
export const getUserByUsername = async (u: string) => Object.values((await read()).users).find((x) => x.username === u) ?? null;
export const listPublicUserRecords = async (): Promise<UserRecord[]> =>
  Object.values((await read()).users).filter((u) => u.isPublic);

export const getOrCreateUser = (id: string, name: string, email: string) => update((db) => {
  if (db.users[id]) return db.users[id];
  const taken = new Set([...allUsernames(), ...Object.values(db.users).map((u) => u.username)]);
  const base = slugify(name || email.split("@")[0]);
  let username = base, n = 2;
  while (taken.has(username) || RESERVED_USERNAMES.has(username)) username = `${base}-${n++}`;
  return (db.users[id] = { id, username, name: name || username, isPublic: false, connections: {} });
});

const mutate = (id: string, fn: (u: UserRecord) => void) => update((db) => { if (db.users[id]) fn(db.users[id]); });
export const setPublic = (id: string, v: boolean) => mutate(id, (u) => { u.isPublic = v; });
export const setHeadline = (id: string, h: string) => mutate(id, (u) => { u.headline = h; });
export const saveConnection = (id: string, platform: string, c: Connection) => mutate(id, (u) => { u.connections[platform] = c; });
export const removeConnection = (id: string, platform: string) => mutate(id, (u) => { delete u.connections[platform]; });

export interface ProfilePatch {
  name?: string;
  headline?: string;
  bio?: string;
  location?: string;
  availability?: AvailabilityStatus;
  username?: string;
}

export const updateProfileSettings = (id: string, patch: ProfilePatch) =>
  update<{ ok: boolean; error?: string; username?: string }>((db) => {
    const u = db.users[id];
    if (!u) return { ok: false, error: "User not found" };

    if (patch.username !== undefined) {
      const nextSlug = slugify(patch.username);
      if (nextSlug.length < 2) return { ok: false, error: "Username must be at least 2 characters." };
      if (RESERVED_USERNAMES.has(nextSlug) || allUsernames().includes(nextSlug)) {
        return { ok: false, error: `Handle "${nextSlug}" is reserved.` };
      }
      const conflict = Object.values(db.users).some((other) => other.id !== id && other.username === nextSlug);
      if (conflict) return { ok: false, error: `Handle "${nextSlug}" is already taken.` };
      u.username = nextSlug;
    }

    if (patch.name !== undefined && patch.name.trim()) u.name = patch.name.trim().slice(0, 80);
    if (patch.headline !== undefined) u.headline = patch.headline.trim().slice(0, 120);
    if (patch.bio !== undefined) u.bio = patch.bio.trim().slice(0, 320);
    if (patch.location !== undefined) u.location = patch.location.trim().slice(0, 80);
    if (patch.availability !== undefined) u.availability = patch.availability;

    return { ok: true, username: u.username };
  });
