import Link from "next/link";
import { getProfile } from "../src/profile/demo";
import { atsText, TIER_LABEL, summarize } from "../src/profile/render";

const BASE = process.env.SITE_URL ?? "http://localhost:3000";
const TIERS = [
  ["verified", "Proven through official login or API. Strongest signal."],
  ["public_unofficial", "Public data from an unofficial source. Clearly labelled."],
  ["self_reported", "Typed in by the developer. Shown, never disguised as verified."],
  ["link_only", "We link to the original profile. Nothing is claimed."],
] as const;

export default function Home() {
  const p = getProfile("asha-rao")!;
  const s = summarize(p);
  return (
    <div className="wrap">
      <nav>
        <Link className="brand" href="/"><i>DP</i>Developer Passport</Link>
        <div style={{ display: "flex", gap: ".6rem", alignItems: "center" }}>
          <Link className="btn alt" href="/u/asha-rao">Sample passport</Link>
          <Link className="btn" href="/login">Sign in / Dashboard →</Link>
        </div>
      </nav>
      <main>
        <section className="hero">
          <div>
            <span className="eyebrow">Proof-of-work, stamped</span>
            <h1>Your code, <em>with receipts.</em></h1>
            <p className="lead">Connect GitHub, LeetCode, Codeforces, Upwork and all your coding accounts. Get one link where every number shows its source, its sync date and whether it’s verified.</p>
            <div className="row">
              <Link className="btn" href="/login">Sign in & Create Passport</Link>
              <Link className="btn alt" href="/u/asha-rao">View sample passport</Link>
              <Link className="btn alt" href="/u/asha-rao?view=recruiter">⚡ Recruiter scan</Link>
            </div>
          </div>
          <div className="book" aria-label="Sample passport preview">
            <span className="eyebrow">Developer Passport</span>
            <h3>{p.name}</h3><p className="sub">{p.headline}</p>
            <div className="mini"><span>Verified problems solved</span><b>{s.verifiedSolved}</b></div>
            <div className="mini"><span>GitHub</span><span className="stamp verified">Verified</span></div>
            <div className="mini"><span>LeetCode</span><span className="stamp self_reported">Self-reported</span></div>
            <div className="mini"><span>Upwork</span><span className="stamp link_only">Link only</span></div>
          </div>
        </section>

        <section className="s">
          <span className="eyebrow">One profile, two audiences</span>
          <h2>Rich for people. Plain for machines.</h2>
          <div className="grid c2">
            <div className="card"><span className="tag">Recruiter view</span><h3>{p.name}</h3><p>{p.headline}</p><div className="num">{s.verifiedSolved}<small>PROBLEMS SOLVED · VERIFIED</small></div><p>Every number links to the original profile.</p></div>
            <div><span className="tag">Screener view · /u/asha-rao/ats</span><pre>{atsText(p, BASE)}</pre></div>
          </div>
        </section>

        <section className="s">
          <span className="eyebrow">Trust, made visible</span>
          <h2>Four stamps. No guessing.</h2>
          <div className="grid c4">
            {TIERS.map(([t, d]) => (<div className="card" key={t}><span className={`stamp ${t}`}>{TIER_LABEL[t]}</span><p>{d}</p></div>))}
          </div>
        </section>

        <section className="s">
          <span className="eyebrow">How it works</span>
          <h2>From accounts to one link.</h2>
          <div className="grid c3">
            <div className="card"><h3>1. Sign in</h3><p>Log in with GitHub. We never ask for passwords from other sites.</p></div>
            <div className="card"><h3>2. Add platforms</h3><p>Coding sites show solved counts. Freelancing and other sites show a link to your original profile.</p></div>
            <div className="card"><h3>3. Share one link</h3><p>You choose what is public. Paste the link and a one-line proof into your applications.</p></div>
          </div>
        </section>
      </main>
      <footer>Preview build · sample data · login and live sync are not wired up yet.</footer>
    </div>
  );
}
