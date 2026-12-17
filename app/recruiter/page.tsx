import Link from "next/link";
import { headers } from "next/headers";
import { listPublicProfiles } from "../../src/profile/load";
import { getBaseUrl } from "../../src/lib/url";
import { RecruiterClient } from "./RecruiterClient";
import { SiteFooter } from "../components/SiteFooter";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Recruiter Workspace · Developer Passport",
  description: "Inspect verified candidate receipts, compare profiles side-by-side, and export hiring-manager briefs.",
};

export default async function RecruiterPage() {
  const base = getBaseUrl(await headers());
  const profiles = await listPublicProfiles();

  return (
    <>
    <div className="wrap">
      <nav>
        <Link className="brand" href="/">
          <i>DP</i>Developer Passport
        </Link>
        <div style={{ display: "flex", gap: ".55rem", alignItems: "center" }}>
          <Link className="btn-link" href="/jobs">
            Jobs
          </Link>
          <Link className="btn alt" href="/u/asha-rao">
            Sample passport
          </Link>
          <Link className="btn" href="/login">
            Candidate Sign in
          </Link>
        </div>
      </nav>

      <main className="pwrap">
        <RecruiterClient profiles={profiles} baseUrl={base} />
      </main>
    </div>
    <SiteFooter />
    </>
  );
}
