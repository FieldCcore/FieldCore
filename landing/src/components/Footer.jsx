import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="footer-inner">

        {/* ── Brand block + navigation groups ── */}
        <div className="footer-top">

          <div className="footer-brand">
            <Link href="/" className="footer-brand-name" aria-label="FieldCore — home">
              FIELDCORE<sup>™</sup>
            </Link>
            <p className="footer-brand-tag">
              Authorization infrastructure for consequential institutional actions.
            </p>
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">

            <div className="footer-col">
              <div className="footer-col-title">Platform</div>
              <div className="footer-links">
                <Link href="/#how-it-works">How FieldCore works</Link>
                <Link href="/platform">Platform overview</Link>
                <Link href="/implementation">Implementation</Link>
                <Link href="/pricing">Commercial model</Link>
              </div>
            </div>

            <div className="footer-col">
              <div className="footer-col-title">Solutions</div>
              <div className="footer-links">
                <Link href="/solutions/banking-wealth">Banking &amp; Wealth</Link>
                <Link href="/solutions/healthcare">Healthcare</Link>
                <Link href="/solutions/legal-corporate">Legal &amp; Corporate</Link>
                <Link href="/solutions/critical-operations">Critical Operations</Link>
              </div>
            </div>

            <div className="footer-col">
              <div className="footer-col-title">Company</div>
              <div className="footer-links">
                <Link href="/about">About</Link>
                <Link href="/#enterprise">Enterprise adoption</Link>
                <Link href="/contact">Contact</Link>
                <Link href="/faq">FAQ</Link>
              </div>
            </div>

            <div className="footer-col">
              <div className="footer-col-title">Trust &amp; Legal</div>
              <div className="footer-links">
                <Link href="/security-trust">Security &amp; Trust</Link>
                <Link href="/trust">Trust &amp; Legal hub</Link>
                <Link href="/ai-data-use">AI &amp; Data Use</Link>
                <Link href="/acceptable-use">Acceptable Use</Link>
                <Link href="/security-reporting">Security Reporting</Link>
                <Link href="/developers">Developers</Link>
              </div>
            </div>

          </nav>
        </div>

        {/* ── Bottom bar ── */}
        <div className="footer-bottom">
          <span className="footer-copy">© 2026 FieldCore Inc.</span>
          <div className="footer-legal">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Service</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
