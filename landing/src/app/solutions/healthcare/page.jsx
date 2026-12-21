import MarketingShell from '@/components/MarketingShell';
import Link from 'next/link';

export const metadata = {
  title: 'Healthcare | FieldCore — Authorization Infrastructure',
  description: 'FieldCore governs authorization for medical decisions and consequential clinical actions governed by care directives, guardianship instruments, and institutional protocol.',
};

const USE_CASES = [
  'Healthcare proxies',
  'Guardianship authority',
  'Care directives',
  'Clinical access authorization',
  'Consent instrument evaluation',
];

export default function HealthcarePage() {
  return (
    <MarketingShell>
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Healthcare</div>
        <h1 className="mkt-hero-title">
          Authorization for<br />
          <em>clinical authority.</em>
        </h1>
        <p className="mkt-hero-sub">
          Healthcare institutions face authorization decisions when consequential clinical
          actions are requested on behalf of a patient. The authority may be documented
          in a care directive, guardianship instrument, or healthcare proxy — but
          evaluating it at the point of action requires a controlled, auditable process.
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

      <section className="mkt-section mkt-section-white" aria-labelledby="hc-a-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">The authorization problem</p>
            <h2 id="hc-a-heading" className="dv-sec-h2">
              Authority is documented.<br />Evaluation is the gap.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              A healthcare proxy may authorize medical decisions. A guardianship order may
              govern access on behalf of a patient. The document exists. The question is
              whether the institution can evaluate that authority deterministically at the
              point of action — with a complete, auditable record of the basis for the
              decision.
            </p>
            <div className="dv-contract-group" role="list" aria-label="Healthcare authorization use cases">
              {USE_CASES.map(uc => (
                <span key={uc} className="dv-contract-pill" role="listitem">{uc}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mkt-section mkt-section-cream" aria-labelledby="hc-b-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Illustrative case</p>
            <h2 id="hc-b-heading" className="dv-sec-h2">
              Clinical authorization under<br />a healthcare proxy.
            </h2>
          </div>
          <div className="dv-sec-content">
            <div className="sol-case-block">
              <div className="sol-case-field">
                <span className="sol-case-k">Actor</span>
                <span className="sol-case-v">David Sato</span>
              </div>
              <div className="sol-case-field">
                <span className="sol-case-k">Authority for</span>
                <span className="sol-case-v">Eleanor Sato</span>
              </div>
              <div className="sol-case-field">
                <span className="sol-case-k">Authority source</span>
                <span className="sol-case-v">Healthcare proxy instrument</span>
              </div>
              <div className="sol-case-field">
                <span className="sol-case-k">Policy</span>
                <span className="sol-case-v">Institutional care directive protocol</span>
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

      <section className="mkt-section mkt-section-navy" aria-labelledby="hc-cta-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Get started</p>
            <h2 id="hc-cta-heading" className="dv-sec-h2 dv-sec-h2-light">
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
