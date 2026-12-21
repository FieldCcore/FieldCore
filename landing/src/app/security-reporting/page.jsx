import Link from 'next/link';
import MarketingShell from '@/components/MarketingShell';
import FieldCoreGlyph from '@/components/FieldCoreGlyph';

export const metadata = {
  title: 'Security Reporting | FieldCore — Authorization Infrastructure',
  description: 'How to report a potential security vulnerability to FieldCore. Responsible disclosure process and contact information.',
  openGraph: {
    title: 'Security Reporting | FieldCore — Authorization Infrastructure',
    description: 'How to report a potential security vulnerability to FieldCore.',
  },
  twitter: {
    card: 'summary',
    title: 'Security Reporting | FieldCore — Authorization Infrastructure',
  },
};

const WHAT_TO_REPORT = [
  'Authentication or authorization bypass vulnerabilities',
  'Injection vulnerabilities (SQL, command, template, or similar)',
  'Cross-site scripting (XSS) or cross-site request forgery (CSRF)',
  'Insecure direct object references or broken access controls',
  'Exposure of institution data outside its authorized scope',
  'Cryptographic weaknesses in data storage or transmission',
  'Server-side request forgery (SSRF) or remote code execution',
];

const HOW_TO_REPORT = [
  'Include a clear description of the potential vulnerability.',
  'Describe the steps required to reproduce the issue, including any tools, payloads, or configurations used.',
  'Identify the affected component, endpoint, or behavior where known.',
  'Attach screenshots, logs, or proof-of-concept code if you have them. Do not include real customer data in your report.',
  'Describe the potential impact if the vulnerability were exploited.',
  'Include your contact information so we can follow up.',
];

export default function SecurityReportingPage() {
  return (
    <MarketingShell>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Security Reporting</div>
        <h1 className="mkt-hero-title">
          Report a potential<br />
          <em>security vulnerability.</em>
        </h1>
        <p className="mkt-hero-sub">
          If you believe you have found a security vulnerability in FieldCore, please report
          it to us. We take security reports seriously and will respond to credible findings.
        </p>
      </section>

      {/* ── What to report ────────────────────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="sr-what-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="probe" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Scope</p>
            <h2 id="sr-what-heading" className="dv-sec-h2">
              What to report.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              We are interested in reports of genuine security vulnerabilities in the FieldCore
              platform, including but not limited to:
            </p>
            <ul className="sr-what-list" aria-label="Reportable vulnerability types" style={{ marginTop: 12 }}>
              {WHAT_TO_REPORT.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
            <p className="dv-body" style={{ marginTop: 16 }}>
              We are not looking for reports of missing security headers in isolation, rate limiting
              on non-sensitive endpoints, or theoretical vulnerabilities without a demonstrated
              impact path.
            </p>
          </div>
        </div>
      </section>

      {/* ── How to report ─────────────────────────────────────────────── */}
      <section className="mkt-section mkt-section-cream" aria-labelledby="sr-how-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="boundary-frame" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Process</p>
            <h2 id="sr-how-heading" className="dv-sec-h2">
              How to report.
            </h2>
          </div>
          <div className="dv-sec-content">
            <ol className="sr-how-list" aria-label="Reporting steps">
              {HOW_TO_REPORT.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
            <div className="sr-contact-row" style={{ marginTop: 20 }}>
              <span>Send your report to</span>
              <a href="mailto:hello@getfieldcore.com" className="sr-contact-link">
                hello@getfieldcore.com
              </a>
              <span>or use the</span>
              <Link href="/contact" className="sr-contact-link">contact form</Link>
              <span>.</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Responsible disclosure ────────────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="sr-disclosure-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="assurance-ring" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Responsible disclosure</p>
            <h2 id="sr-disclosure-heading" className="dv-sec-h2">
              Our expectations.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              We ask that you give us reasonable time to investigate and address a reported
              vulnerability before sharing details publicly. We ask that you avoid accessing,
              modifying, or exfiltrating data beyond what is necessary to demonstrate the issue,
              and that you do not disrupt platform availability during your research.
            </p>
            <p className="dv-body">
              We will acknowledge credible reports, keep you informed of our progress where
              appropriate, and work to address confirmed vulnerabilities.
            </p>
            <p className="sr-disclosure-note">
              FieldCore does not currently operate a formal bug bounty program. We do not offer
              monetary rewards for security reports at this time. Submission of a report does not
              create any contractual obligation on the part of FieldCore Inc.
            </p>
          </div>
        </div>
      </section>

    </MarketingShell>
  );
}
