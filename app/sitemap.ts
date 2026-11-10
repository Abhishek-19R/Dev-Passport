import { allUsernames } from "../src/profile/demo";
const BASE = process.env.SITE_URL ?? "http://localhost:3000";
export default function sitemap() { return [{ url: BASE }, ...allUsernames().map((u) => ({ url: `${BASE}/u/${u}` }))]; }
