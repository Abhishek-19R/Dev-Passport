import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { loadProfile } from "../../../src/profile/load";
import { jsonLdString } from "../../../src/profile/render";
import { ProfileClient } from "./ProfileClient";

const BASE = process.env.SITE_URL ?? "http://localhost:3000";
type Props = {
  params: Promise<{ username: string }>;
  searchParams?: Promise<{ view?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await loadProfile((await params).username);
  if (!p) return { robots: { index: false } };
  return {
    title: `${p.name}: Developer Passport`,
    description: `${p.headline}. Verified proof-of-work with receipts.`,
    alternates: { canonical: `${BASE}/u/${p.username}` },
    robots: { index: true, follow: true },
  };
}

export default async function ProfilePage({ params, searchParams }: Props) {
  const resolvedParams = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const p = await loadProfile(resolvedParams.username);
  if (!p) notFound();

  const initials = p.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  const mrz = `P<DEV<${p.username.toUpperCase().replace(/-/g, "<")}<<<<<<<<<<<<<<<<<<<<`;
  const isRecruiterView = resolvedSearchParams.view === "recruiter";

  return (
    <div className="wrap pf">
      {/* Search Engine & Machine Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(p, BASE) }}
      />

      {/* Navigation */}
      <nav>
        <Link className="brand" href="/">
          <i>DP</i>Developer Passport
        </Link>
        <div style={{ display: "flex", gap: ".6rem", alignItems: "center" }}>
          <Link
            className="btn alt"
            href={`/u/${p.username}?view=recruiter`}
            style={{ fontSize: ".85rem", padding: ".5rem .85rem" }}
          >
            ⚡ Recruiter Mode
          </Link>
          <Link
            className="btn alt"
            href={`/u/${p.username}/ats`}
            style={{ fontSize: ".85rem", padding: ".5rem .85rem" }}
          >
            Plain-text ATS
          </Link>
          <Link
            className="btn"
            href="/login"
            style={{ fontSize: ".85rem", padding: ".5rem .85rem" }}
          >
            Sign in
          </Link>
        </div>
      </nav>

      <main className="pwrap">
        <ProfileClient
          profile={p}
          baseUrl={BASE}
          initials={initials}
          mrz={mrz}
          initialRecruiterMode={isRecruiterView}
        />
      </main>
    </div>
  );
}
