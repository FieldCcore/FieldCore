import MarketingShell from '@/components/MarketingShell';
import Link from 'next/link';

export const metadata = {
  title: 'Banking & Wealth | FieldCore — Authorization Infrastructure',
  description: 'FieldCore governs authorization for wire transfers, account changes, and financial actions governed by powers of attorney, trust instruments, and institutional policy.',
};

const USE_CASES = [
  'Powers of attorney',
  'Trust administration',
  'Wire transfer authorization',
  'Account authority changes',
  'Estate and inheritance actions',
];

export default function BankingWealthPage() {
  return (
    <MarketingShell>
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Banking &amp; Wealth</div>
        <h1 className="mkt-hero-title">
          Authorization for<br />
          <em>financial authority.</em>
        </h1>
        <p className="mkt-hero-sub">
          Banking and wealth management institutions face authorization decisions when
          financial actions are requested by a person claiming authority — through a power
          of attorney, trust instrument, or institutional directive — over an account or
          resource.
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

      <section className="mkt-section mkt-section-white" aria-labelledby="bw-a-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">The authorization problem</p>
            <h2 id="bw-a-heading" className="dv-sec-h2">
              Authority is documented.<br />Evaluation is the gap.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              A power of attorney may authorize a wire transfer. A trust instrument may
              govern account access. The document exists. The question is whether the
              institution can evaluate that authority deterministically at the point of
              action — with a complete record of why the decision was reached.
            </p>
            <div className="dv-contract-group" role="list" aria-label="Banking and wealth authorization use cases">
              {USE_CASES.map(uc => (
                <span key={uc} className="dv-contract-pill" role="listitem">{uc}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mkt-section mkt-section-cream" aria-labelledby="bw-b-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Illustrative case</p>
            <h2 id="bw-b-heading" className="dv-sec-h2">
              Wire transfer authorization<br />under a power of attorney.
            </h2>
          </div>
          <div className="dv-sec-content">
            <div className="sol-case-block">
              <div className="sol-case-field">
                <span className="sol-case-k">Actor</span>
                <span className="sol-case-v">Sarah Mitchell</span>
              </div>
              <div className="sol-case-field">
                <span className="sol-case-k">Action</span>
                <span className="sol-case-v">Initiate wire transfer</span>
              </div>
              <div className="sol-case-field">
                <span className="sol-case-k">Resource</span>
                <span className="sol-case-v">Morrison Family Trust</span>
              </div>
              <div className="sol-case-field">
                <span className="sol-case-k">Authority source</span>
                <span className="sol-case-v">Durable Power of Attorney</span>
              </div>
              <div className="sol-case-field">
                <span className="sol-case-k">Evidence</span>
                <span className="sol-case-v sol-case-mono">POA §7.2</span>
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

      <section className="mkt-section mkt-section-navy" aria-labelledby="bw-cta-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Get started</p>
            <h2 id="bw-cta-heading" className="dv-sec-h2 dv-sec-h2-light">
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
