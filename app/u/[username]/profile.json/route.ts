import { loadProfile } from "../../../../src/profile/load";
export async function GET(_: Request, ctx: { params: Promise<{ username: string }> }) {
  const p = await loadProfile((await ctx.params).username);
  return p ? Response.json(p) : Response.json({ error: "Not found" }, { status: 404 });
}
