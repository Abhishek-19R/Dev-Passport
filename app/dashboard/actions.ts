"use server";
import { revalidatePath } from "next/cache";
import { currentUser, signOut } from "../../auth";
import { getAdapter } from "../../src/integrations/registry";
import { syncPlatform } from "../../src/integrations/sync";
import { selfReported } from "../../src/integrations/selfreported";
import { withoutOwnershipProof } from "../../src/integrations/trust";
import { checkOwnership, newChallenge } from "../../src/integrations/ownership";
import { createLimiter } from "../../src/integrations/ratelimit";
import type { FetchFn } from "../../src/integrations/adapter";
import type { AvailabilityStatus } from "../../src/profile/demo";
import {
  getUserById,
  removeConnection,
  saveConnection,
  setHeadline,
  setPublic,
  updateProfileSettings,
} from "../../src/store/store";

export interface ActionState {
  ok?: boolean;
  error?: string;
  message?: string;
}

const allow = createLimiter(2000);
async function me() {
  const u = await currentUser();
  if (!u) throw new Error("Not signed in");
  return u;
}

function revalidateUserPaths(username?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/recruiter");
  if (username) {
    revalidatePath(`/u/${username}`);
    revalidatePath(`/u/${username}/ats`);
  }
}

export async function updateHeadline(fd: FormData) {
  const user = await me();
  const headline = String(fd.get("headline") ?? "").trim().slice(0, 100);
  if (headline) {
    await setHeadline(user.id, headline);
    const dbUser = await getUserById(user.id);
    revalidateUserPaths(dbUser?.username);
  }
}

export async function updateProfileAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const user = await me();
    const prevUser = await getUserById(user.id);
    const availabilityRaw = String(fd.get("availability") ?? "open");
    const availability: AvailabilityStatus =
      availabilityRaw === "selective" || availabilityRaw === "not_looking" ? availabilityRaw : "open";

    const res = await updateProfileSettings(user.id, {
      name: String(fd.get("name") ?? ""),
      username: String(fd.get("username") ?? ""),
      headline: String(fd.get("headline") ?? ""),
      location: String(fd.get("location") ?? ""),
      bio: String(fd.get("bio") ?? ""),
      availability,
    });

    if (!res.ok) return { ok: false, error: res.error ?? "Failed to update profile." };
    revalidateUserPaths(prevUser?.username);
    revalidateUserPaths(res.username);
    return { ok: true, message: "Profile settings saved." };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed to save profile." };
  }
}

export async function addPlatformAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const user = await me();
    const dbUser = await getUserById(user.id);
    const platformType = String(fd.get("platform") ?? "");

    if (platformType === "custom") {
      const customName = String(fd.get("customName") ?? "").trim().slice(0, 40) || "Custom Platform";
      const customUrl = String(fd.get("customUrl") ?? "").trim();
      const handle = String(fd.get("handle") ?? "").trim().slice(0, 40) || "profile";
      const highlight = String(fd.get("highlight") ?? "").trim().slice(0, 120);

      try {
        const parsed = new URL(customUrl);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          return { ok: false, error: "Custom URL must start with http:// or https://." };
        }
      } catch {
        return { ok: false, error: "Please enter a valid profile URL." };
      }

      const customId = `custom_${customName.toLowerCase().replace(/[^a-z0-9]/g, "")}_${Date.now()}`;
      await saveConnection(user.id, customId, {
        displayName: customName,
        handle,
        result: {
          status: "ok",
          stats: { metrics: {}, partial: false },
          sourceUrl: customUrl,
          fetchedAt: new Date().toISOString(),
          trustTier: "link_only",
        },
        highlights: highlight ? [highlight] : undefined,
      });
      revalidateUserPaths(dbUser?.username);
      return { ok: true, message: `Added ${customName} link.` };
    }

    const adapter = getAdapter(platformType, process.env);
    if (!adapter) return { ok: false, error: "Platform integration is currently disabled." };

    let handle: string;
    try {
      handle = adapter.parseHandle(String(fd.get("handle") ?? ""));
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : "Invalid handle format." };
    }

    let result;
    let badges;

    if (adapter.id === "hackerrank") {
      const selected = fd.getAll("hrLanguage").map(String).filter(Boolean);
      const customExtra = String(fd.get("hrCustom") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const manualLangs = Array.from(new Set([...selected, ...customExtra]));

      try {
        const liveSync = withoutOwnershipProof(await syncPlatform(adapter, handle, fetch as unknown as FetchFn));
        if (liveSync.status === "ok" && liveSync.stats?.badges && liveSync.stats.badges.length > 0) {
          result = liveSync;
          badges = liveSync.stats.badges;
        }
      } catch {
        // fallback to manual/self-reported
      }

      if (!result) {
        const hrBadges = manualLangs.length > 0
          ? manualLangs.map((lang) => ({
              name: lang,
              stars: 5,
              maxStars: 5,
              label: "5★ Gold",
            }))
          : [
              { name: "Python", stars: 5, maxStars: 5, label: "5★ Gold" },
              { name: "C++", stars: 5, maxStars: 5, label: "5★ Gold" },
            ];
        result = selfReported(adapter, handle, { badges: hrBadges.length });
        badges = hrBadges;
      }
    } else if (adapter.maxTrustTier === "self_reported") {
      result = selfReported(adapter, handle, { problemsSolved: Number(fd.get("solved")) });
    } else {
      if (!allow(`${user.id}:${adapter.id}`)) {
        return { ok: false, error: "Please wait a moment before syncing this platform again." };
      }
      result = withoutOwnershipProof(await syncPlatform(adapter, handle, fetch as unknown as FetchFn));
      if (result.status === "error" && !result.stats) {
        return { ok: false, error: result.error || `Could not sync @${handle} from ${adapter.displayName}.` };
      }
    }

    await saveConnection(user.id, adapter.id, {
      displayName: adapter.displayName,
      handle,
      result,
      badges: badges || result.stats?.badges,
      languages: result.stats?.languages,
    });
    revalidateUserPaths(dbUser?.username);
    return { ok: true, message: `Synced ${adapter.displayName} (@${handle}).` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed to connect platform." };
  }
}

export async function addPlatform(fd: FormData) {
  await addPlatformAction({}, fd);
}

export async function resyncPlatform(fd: FormData) {
  const user = await me();
  const dbUser = await getUserById(user.id);
  const id = String(fd.get("platform") ?? "");
  const conn = dbUser?.connections[id];
  if (!conn) return;
  const adapter = getAdapter(id, process.env);
  if (!adapter) return;
  if (!allow(`${user.id}:resync:${id}`)) return;

  const fresh = await syncPlatform(adapter, conn.handle, fetch as unknown as FetchFn, conn.result);
  const wasVerified = conn.result.ownerVerified === true;
  const nextResult = wasVerified && adapter.maxTrustTier === "verified" && fresh.status === "ok"
    ? { ...fresh, trustTier: "verified" as const, ownerVerified: true, ownershipChallenge: conn.result.ownershipChallenge }
    : { ...withoutOwnershipProof(fresh), ownerVerified: wasVerified, ownershipChallenge: conn.result.ownershipChallenge };

  await saveConnection(user.id, id, {
    ...conn,
    result: nextResult,
    badges: nextResult.stats?.badges ?? conn.badges,
    languages: nextResult.stats?.languages ?? conn.languages,
  });
  revalidateUserPaths(dbUser?.username);
}

export async function startOwnershipChallenge(fd: FormData) {
  const user = await me();
  const dbUser = await getUserById(user.id);
  const id = String(fd.get("platform") ?? "");
  const conn = dbUser?.connections[id];
  if (!conn) return;

  const code = newChallenge();
  await saveConnection(user.id, id, {
    ...conn,
    result: { ...conn.result, ownershipChallenge: code },
  });
  revalidateUserPaths(dbUser?.username);
}

export async function verifyOwnershipAction(fd: FormData) {
  const user = await me();
  const dbUser = await getUserById(user.id);
  const id = String(fd.get("platform") ?? "");
  const conn = dbUser?.connections[id];
  const code = conn?.result.ownershipChallenge;
  if (!conn || !code) return;

  const adapter = getAdapter(id, process.env);
  if (!adapter) return;

  const fresh = await syncPlatform(adapter, conn.handle, fetch as unknown as FetchFn, conn.result);
  const matched = checkOwnership(fresh.stats?.ownerHint ?? "", code);

  if (matched) {
    const upgradedTier = adapter.maxTrustTier === "verified" ? "verified" : fresh.trustTier;
    await saveConnection(user.id, id, {
      ...conn,
      result: {
        ...fresh,
        trustTier: upgradedTier,
        ownerVerified: true,
        ownershipChallenge: undefined,
      },
      badges: fresh.stats?.badges ?? conn.badges,
      languages: fresh.stats?.languages ?? conn.languages,
    });
  }
  revalidateUserPaths(dbUser?.username);
}

export async function removePlatform(fd: FormData) {
  const user = await me();
  const dbUser = await getUserById(user.id);
  await removeConnection(user.id, String(fd.get("platform")));
  revalidateUserPaths(dbUser?.username);
}

export async function togglePublic(fd: FormData) {
  const user = await me();
  await setPublic(user.id, fd.get("public") === "on");
  const dbUser = await getUserById(user.id);
  revalidateUserPaths(dbUser?.username);
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}
