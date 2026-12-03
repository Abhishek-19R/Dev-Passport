import { allUsernames } from "../src/profile/demo";
import { getBaseUrl } from "../src/lib/url";
export default function sitemap() {
  const base = getBaseUrl();
  return [{ url: base }, ...allUsernames().map((u) => ({ url: `${base}/u/${u}` }))];
}
