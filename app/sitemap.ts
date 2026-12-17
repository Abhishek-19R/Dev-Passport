import { listPublicProfiles } from "../src/profile/load";
import { getBaseUrl } from "../src/lib/url";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const base = getBaseUrl();
  const profiles = await listPublicProfiles();
  return [
    { url: base },
    { url: `${base}/recruiter` },
    { url: `${base}/jobs` },
    ...profiles.map((p) => ({ url: `${base}/u/${p.username}` })),
  ];
}
