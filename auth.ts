import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";

// Dev login exists only for local testing: needs ENABLE_DEV_LOGIN=true and is never active in production.
export const devLoginEnabled = () => process.env.ENABLE_DEV_LOGIN === "true" && process.env.NODE_ENV !== "production";
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google, // reads AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET
    ...(devLoginEnabled() ? [Credentials({
      credentials: { email: {} },
      authorize: async (c) => {
        const email = String(c?.email ?? "").trim().toLowerCase();
        if (!devLoginEnabled() || !EMAIL_RE.test(email)) return null;
        return { id: `dev:${email}`, email, name: email.split("@")[0] };
      },
    })] : []),
  ],
  callbacks: {
    // Only accept Google accounts whose email Google says is verified.
    signIn: async ({ account, profile }) => account?.provider !== "google" || profile?.email_verified === true,
    jwt: async ({ token, account, user }) => {
      if (account && user) token.uid = account.provider === "google" ? `google:${account.providerAccountId}` : user.id;
      return token;
    },
    session: async ({ session, token }) => { (session.user as { id?: string }).id = token.uid as string; return session; },
  },
});

/** The signed-in user's id from the server-side session. Never trust an id sent by the browser. */
export async function currentUser() {
  const s = await auth();
  const id = (s?.user as { id?: string } | undefined)?.id;
  return id ? { id, name: s?.user?.name ?? "", email: s?.user?.email ?? "" } : null;
}
