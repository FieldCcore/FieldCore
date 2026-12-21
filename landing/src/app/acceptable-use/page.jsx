import Link from 'next/link';
import MarketingShell from '@/components/MarketingShell';
import FieldCoreGlyph from '@/components/FieldCoreGlyph';

export const metadata = {
  title: 'Acceptable Use | FieldCore — Authorization Infrastructure',
  description: 'Acceptable Use Policy for the FieldCore authorization platform. Permitted purposes and prohibited uses.',
  openGraph: {
    title: 'Acceptable Use | FieldCore — Authorization Infrastructure',
    description: 'Acceptable Use Policy for the FieldCore authorization platform.',
  },
  twitter: {
    card: 'summary',
    title: 'Acceptable Use | FieldCore — Authorization Infrastructure',
  },
};

const PROHIBITED = [
  'Using FieldCore to authorize actions that the institution does not have legal authority to authorize.',
  'Submitting fabricated, forged, or materially altered Authority Instruments for verification.',
  'Circumventing or attempting to circumvent the human verification requirement.',
  'Using FieldCore to evaluate authorization for actions that are illegal under applicable law.',
  'Attempting to access, extract, or infer institutional data belonging to another institution.',
  'Reverse engineering, disassembling, or probing FieldCore systems to discover proprietary authorization logic.',
  'Automated evaluation requests submitted at a rate that materially exceeds the institution\'s legitimate authorization volume.',
  'Using FieldCore as a component in a system designed to evade regulatory oversight or legal process.',
];

export default function AcceptableUsePage() {
  return (
    <MarketingShell>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Acceptable Use</div>
        <h1 className="mkt-hero-title">
          FieldCore is for<br />
          <em>legitimate authorization.</em>
        </h1>
        <p className="mkt-hero-sub">
          The FieldCore platform is intended for institutions that need to evaluate
          authorization based on real authority evidence. Use of the platform is subject
          to the Terms of Service and this Acceptable Use Policy.
        </p>
      </section>

      {/* ── Permitted purpose ─────────────────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="au-permitted-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="assurance-ring" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Permitted purpose</p>
            <h2 id="au-permitted-heading" className="dv-sec-h2">
              What FieldCore is for.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              FieldCore is designed for institutions that need a structured, explainable authorization
              evaluation based on verified authority instruments — such as powers of attorney,
              corporate resolutions, care directives, and similar documents that carry legal or
              institutional authority.
            </p>
            <p className="dv-body">
              Use of the platform is limited to the evaluation of authorization for actions that
              the institution has legal authority to authorize and that fall within the institution&rsquo;s
              permitted scope under its agreement with FieldCore.
            </p>
          </div>
        </div>
      </section>

      {/* ── Prohibited uses ───────────────────────────────────────────── */}
      <section className="mkt-section mkt-section-cream" aria-labelledby="au-prohibited-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="boundary-frame" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Prohibited uses</p>
            <h2 id="au-prohibited-heading" className="dv-sec-h2">
              What is not permitted.
            </h2>
          </div>
          <div className="dv-sec-content">
            <ul className="au-prohibited-list" aria-label="Prohibited uses">
              {PROHIBITED.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Terms reference ───────────────────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="au-terms-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Terms of Service</p>
            <h2 id="au-terms-heading" className="dv-sec-h2">
              This policy and the Terms.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              This Acceptable Use Policy is incorporated into and governed by the{' '}
              <Link href="/terms" style={{ color: 'var(--navy)', fontWeight: 600 }}>
                Terms of Service
              </Link>
              . Capitalized terms not defined here have the meanings given in the Terms of Service.
              In the event of a conflict between this policy and the Terms of Service, the Terms
              of Service govern.
            </p>
            <p className="dv-body">
              Questions about permitted uses should be directed to the FieldCore team before
              beginning that use — not after.
            </p>
            <div style={{ marginTop: 20 }}>
              <Link href="/contact" className="btn btn-sand">
                Discuss your authorization use case
              </Link>
            </div>
          </div>
        </div>
      </section>

    </MarketingShell>
  );
}
