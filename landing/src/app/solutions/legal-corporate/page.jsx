import MarketingShell from '@/components/MarketingShell';
import Link from 'next/link';

export const metadata = {
  title: 'Legal & Corporate | FieldCore — Authorization Infrastructure',
  description: 'FieldCore governs authorization for corporate resolutions, signing authority, and legal actions governed by organizational authority instruments and institutional policy.',
};

const USE_CASES = [
  'Corporate resolutions',
  'Signing authority',
  'Procurement authorization',
  'Organizational policy evaluation',
  'Multi-party approval workflows',
];

export default function LegalCorporatePage() {
  return (
    <MarketingShell>
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Legal &amp; Corporate</div>
        <h1 className="mkt-hero-title">
          Authorization for<br />
          <em>institutional authority.</em>
        </h1>
        <p className="mkt-hero-sub">
          Corporate and legal institutions face authorization decisions when consequential
          actions require resolution against organizational authority — corporate
          resolutions, signing authority, procurement policy, and multi-party approval
          structures.
        </p>
        <div className="mkt-hero-ctas">
          <Link href="/contact" className="btn btn-sand btn-lg">
            Discuss your authorization use case
          </Link>
          <Link href="/solutions" className="dv-ghost-cta">
            All use cases
          </Link>
        </div>
      </section>

      <section className="mkt-section mkt-section-white" aria-labelledby="lc-a-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">The authorization problem</p>
            <h2 id="lc-a-heading" className="dv-sec-h2">
              Authority is documented.<br />Evaluation is the gap.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              A corporate resolution may grant signing authority. An enterprise procurement
              policy may define approval thresholds. The documents exist. The question is
              whether the institution can evaluate that authority deterministically at the
              point of action — producing a traceable record of why the decision was reached.
            </p>
            <div className="dv-contract-group" role="list" aria-label="Legal and corporate authorization use cases">
              {USE_CASES.map(uc => (
                <span key={uc} className="dv-contract-pill" role="listitem">{uc}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mkt-section mkt-section-cream" aria-labelledby="lc-b-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Illustrative case</p>
            <h2 id="lc-b-heading" className="dv-sec-h2">
              Procurement authorization<br />under a corporate resolution.
            </h2>
          </div>
          <div className="dv-sec-content">
            <div className="sol-case-block">
              <div className="sol-case-field">
                <span className="sol-case-k">Actor</span>
                <span className="sol-case-v">Rachel Okonkwo</span>
              </div>
              <div className="sol-case-field">
                <span className="sol-case-k">Organization</span>
                <span className="sol-case-v">Meridian Capital Group</span>
              </div>
              <div className="sol-case-field">
                <span className="sol-case-k">Authority source</span>
                <span className="sol-case-v">Corporate Authorization Resolution</span>
              </div>
              <div className="sol-case-field">
                <span className="sol-case-k">Policy</span>
                <span className="sol-case-v">Enterprise Procurement Policy</span>
              </div>
              <div className="sol-case-field">
                <span className="sol-case-k">Decision</span>
                <span className="sol-case-v sol-case-decision">Review required</span>
              </div>
            </div>
            <p className="sol-case-note">
              Illustrative. Actual authorization decisions depend on verified authority and
              institutional policy specific to the deployment.
            </p>
          </div>
        </div>
      </section>

      <section className="mkt-section mkt-section-navy" aria-labelledby="lc-cta-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Get started</p>
            <h2 id="lc-cta-heading" className="dv-sec-h2 dv-sec-h2-light">
              Discuss your authorization use case.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body dv-body-light">
              Enterprise deployment begins with the specific consequential action and
              authority context being governed.
            </p>
            <Link href="/contact" className="btn btn-sand btn-lg">
              Discuss your authorization use case
            </Link>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
