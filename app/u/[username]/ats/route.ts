import { loadProfile } from "../../../../src/profile/load";
import { atsText } from "../../../../src/profile/render";
const BASE = process.env.SITE_URL ?? "http://localhost:3000";
export async function GET(_: Request, ctx: { params: Promise<{ username: string }> }) {
  const p = await loadProfile((await ctx.params).username);
  if (!p) return new Response("Not found\n", { status: 404 });
  return new Response(atsText(p, BASE), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
