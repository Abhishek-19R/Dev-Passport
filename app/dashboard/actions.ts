"use server";
import { revalidatePath } from "next/cache";
import { currentUser, signOut } from "../../auth";
import { getAdapter } from "../../src/integrations/registry";
import { syncPlatform } from "../../src/integrations/sync";
import { selfReported } from "../../src/integrations/selfreported";
import { withoutOwnershipProof } from "../../src/integrations/trust";
import { createLimiter } from "../../src/integrations/ratelimit";
import type { FetchFn } from "../../src/integrations/adapter";
import { removeConnection, saveConnection, setPublic, setHeadline, getUserById } from "../../src/store/store";

const allow = createLimiter(2000);
async function me() {
  const u = await currentUser();
  if (!u) throw new Error("Not signed in");
  return u;
}

export async function updateHeadline(fd: FormData) {
  const user = await me();
  const headline = String(fd.get("headline") ?? "").trim().slice(0, 100);
  if (headline) {
    await setHeadline(user.id, headline);
    const dbUser = await getUserById(user.id);
    revalidatePath("/dashboard");
    if (dbUser) revalidatePath(`/u/${dbUser.username}`);
  }
}

export async function addPlatform(fd: FormData) {
  const user = await me();
  const platformType = String(fd.get("platform") ?? "");

  // Universal custom platform support (Upwork, Kaggle, Portfolio, etc.)
  if (platformType === "custom") {
    const customName = String(fd.get("customName") ?? "").trim().slice(0, 40) || "Custom Platform";
    const customUrl = String(fd.get("customUrl") ?? "").trim();
    const handle = String(fd.get("handle") ?? "").trim().slice(0, 40) || "profile";
    const highlight = String(fd.get("highlight") ?? "").trim().slice(0, 120);

    // Basic URL safety: ensure valid http/https
    try {
      const parsed = new URL(customUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return;
    } catch {
      return;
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
    revalidatePath("/dashboard");
    return;
  }

  const adapter = getAdapter(platformType, process.env);
  if (!adapter) return;
  const handle = adapter.parseHandle(String(fd.get("handle") ?? ""));
  let result;
  let badges;
  let customHighlights;

  if (adapter.id === "hackerrank") {
    const selected = fd.getAll("hrLanguage").map(String).filter(Boolean);
    const customExtra = String(fd.get("hrCustom") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const manualLangs = Array.from(new Set([...selected, ...customExtra]));

    // Attempt live API sync first
    try {
      const liveSync = withoutOwnershipProof(await syncPlatform(adapter, handle, fetch as unknown as FetchFn));
      if (liveSync.status === "ok" && liveSync.stats?.badges && liveSync.stats.badges.length > 0) {
        result = liveSync;
        badges = liveSync.stats.badges;
        customHighlights = badges.map((b) => `${b.stars}★ Badge: ${b.name}`);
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
            label: "5★ Gold Badge",
          }))
        : [
            { name: "Python", stars: 5, maxStars: 5, label: "5★ Gold Badge" },
            { name: "C++", stars: 5, maxStars: 5, label: "5★ Gold Badge" },
          ];
      result = selfReported(adapter, handle, { badges: hrBadges.length });
      badges = hrBadges;
      customHighlights = hrBadges.map((b) => `5★ Gold Badge: ${b.name}`);
    }
  } else if (adapter.maxTrustTier === "self_reported") {
    result = selfReported(adapter, handle, { problemsSolved: Number(fd.get("solved")) });
  } else {
    if (!allow(`${user.id}:${adapter.id}`)) return; // basic per-user throttle
    result = withoutOwnershipProof(await syncPlatform(adapter, handle, fetch as unknown as FetchFn));
  }

  await saveConnection(user.id, adapter.id, {
    displayName: adapter.displayName,
    handle,
    result,
    badges: badges || result.stats?.badges,
    languages: result.stats?.languages,
    highlights: customHighlights,
  });
  revalidatePath("/dashboard");
}

export async function removePlatform(fd: FormData) {
  await removeConnection((await me()).id, String(fd.get("platform")));
  revalidatePath("/dashboard");
}

export async function togglePublic(fd: FormData) {
  await setPublic((await me()).id, fd.get("public") === "on");
  revalidatePath("/dashboard");
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}
