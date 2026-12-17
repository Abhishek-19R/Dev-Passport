import { redirect } from "next/navigation";
import Link from "next/link";
import { auth, devLoginEnabled, signIn } from "../../auth";
import { Icon } from "../components/Icon";
import { SiteFooter } from "../components/SiteFooter";

export default async function Login() {
  if (await auth()) redirect("/dashboard");
  const googleReady = !!process.env.AUTH_GOOGLE_ID && !!process.env.AUTH_GOOGLE_SECRET;
  return (
    <>
    <div className="wrap">
      <nav>
        <Link className="brand" href="/">
          <i>DP</i>Developer Passport
        </Link>
        <Link className="btn alt" href="/u/asha-rao" style={{ fontSize: ".85rem", padding: ".5rem .85rem" }}>
          Sample Passport
        </Link>
      </nav>

      <main style={{ maxWidth: "28rem", margin: "2rem auto" }}>
        <div className="dp-hero" style={{ padding: "2rem" }}>
          <div className="dp-badge-cluster">
            <span className="dp-protocol-tag">
              <span className="dp-pulse-indicator-small" /> DEVELOPER ACCESS
            </span>
          </div>

          <h1 style={{ fontSize: "2rem", margin: ".4rem 0" }}>Sign in to Passport</h1>
          <p className="dp-sub" style={{ marginBottom: "1.5rem" }}>
            Connect your coding accounts, prove ownership, and get your verified proof-of-work link.
          </p>

          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/dashboard" });
            }}
          >
            <button
              className="dp-btn dp-btn-primary"
              disabled={!googleReady}
              style={{ width: "100%", justifyContent: "center", padding: ".75rem", opacity: googleReady ? 1 : 0.5 }}
            >
              Continue with Google
            </button>
          </form>

          {!googleReady && (
            <p className="dp-sub" style={{ fontSize: ".8rem", marginTop: ".6rem" }}>
              Google OAuth is not configured. Use instant <strong>Dev Sign In</strong> below.
            </p>
          )}

          {devLoginEnabled() && (
            <div style={{ marginTop: "1.5rem", paddingTop: "1.25rem", borderTop: "1px dashed var(--dp-border)" }}>
              <span className="dp-tag">INSTANT DEV SIGN IN (LOCAL TESTING)</span>
              <p className="dp-sub" style={{ fontSize: ".82rem", marginBottom: ".75rem" }}>
                Enter any email address to sign in immediately and test your passport.
              </p>
              <form
                action={async (fd: FormData) => {
                  "use server";
                  await signIn("credentials", {
                    email: String(fd.get("email") ?? "dev@example.com"),
                    redirectTo: "/dashboard",
                  });
                }}
                style={{ display: "grid", gap: ".6rem" }}
              >
                <input
                  name="email"
                  type="email"
                  required
                  defaultValue="alex@developer.io"
                  placeholder="you@example.com"
                />
                <button
                  className="dp-btn dp-btn-highlight"
                  style={{ width: "100%", justifyContent: "center", padding: ".75rem" }}
                >
                  <Icon name="login" size={16} />
                  Instant Dev Sign In →
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
    <SiteFooter />
    </>
  );
}
