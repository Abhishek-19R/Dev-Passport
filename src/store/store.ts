import { promises as fs } from "node:fs";
import path from "node:path";
import type { SyncResult } from "../domain/types";
import { allUsernames, type SkillBadge, type LanguageStat } from "../profile/demo";

// DEV STORE: a JSON file so you can test without a database. Swap for Postgres (see db/migrations) before launch.
export interface Connection { displayName: string; handle: string; result: SyncResult; highlights?: string[]; badges?: SkillBadge[]; languages?: LanguageStat[] }
export interface UserRecord { id: string; username: string; name: string; headline?: string; isPublic: boolean; connections: Record<string, Connection> }
type Db = { users: Record<string, UserRecord> };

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

export const getOrCreateUser = (id: string, name: string, email: string) => update((db) => {
  if (db.users[id]) return db.users[id];
  const taken = new Set([...allUsernames(), ...Object.values(db.users).map((u) => u.username)]);
  const base = slugify(name || email.split("@")[0]);
  let username = base, n = 2;
  while (taken.has(username)) username = `${base}-${n++}`;
  return (db.users[id] = { id, username, name: name || username, isPublic: false, connections: {} });
});
const mutate = (id: string, fn: (u: UserRecord) => void) => update((db) => { if (db.users[id]) fn(db.users[id]); });
export const setPublic = (id: string, v: boolean) => mutate(id, (u) => { u.isPublic = v; });
export const setHeadline = (id: string, h: string) => mutate(id, (u) => { u.headline = h; });
export const saveConnection = (id: string, platform: string, c: Connection) => mutate(id, (u) => { u.connections[platform] = c; });
export const removeConnection = (id: string, platform: string) => mutate(id, (u) => { delete u.connections[platform]; });
