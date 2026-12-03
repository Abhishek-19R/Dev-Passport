import { loadProfile } from "../../../../src/profile/load";
import { atsText } from "../../../../src/profile/render";
import { getBaseUrl } from "../../../../src/lib/url";

export async function GET(req: Request, ctx: { params: Promise<{ username: string }> }) {
  const p = await loadProfile((await ctx.params).username);
  if (!p) return new Response("Not found\n", { status: 404 });
  const base = getBaseUrl(req.headers);
  return new Response(atsText(p, base), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
