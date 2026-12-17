import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-grid">
          <div className="site-footer-brand">
            <Link className="brand" href="/">
              <i>DP</i>Developer Passport
            </Link>
            <p>
              Verified proof-of-work profiles for software engineers, technical recruiters, and automated screeners.
            </p>
          </div>

          <div className="site-footer-col">
            <h4>Product</h4>
            <ul>
              <li><Link href="/login">Create Passport</Link></li>
              <li><Link href="/dashboard">Developer Console</Link></li>
              <li><Link href="/recruiter">Recruiter Workspace</Link></li>
              <li>
                <Link href="/jobs">
                  AI Job Matching <span className="site-footer-soon">Soon</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="site-footer-col">
            <h4>Sample &amp; Machine Views</h4>
            <ul>
              <li><Link href="/u/asha-rao">Sample Passport</Link></li>
              <li><Link href="/u/asha-rao?view=recruiter">Recruiter Quick-Scan</Link></li>
              <li><Link href="/u/asha-rao/ats">Plain-Text ATS</Link></li>
              <li><Link href="/u/asha-rao/profile.json">JSON Profile</Link></li>
            </ul>
          </div>

          <div className="site-footer-col">
            <h4>Trust &amp; Source</h4>
            <ul>
              <li><Link href="/#trust-tiers">4-Tier Trust Model</Link></li>
              <li><Link href="/sitemap.xml">Sitemap</Link></li>
              <li>
                <a
                  href="https://github.com/Abhishek-19R/Dev-Passport"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Repository ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer-bottom">
          <span>© {new Date().getFullYear()} Developer Passport · Honest provenance, zero fabricated scores.</span>
          <span>Next.js · SSRF-safe adapters · Plain-text ATS ready</span>
        </div>
      </div>
    </footer>
  );
}
