import MarketingShell from '@/components/MarketingShell';
import Link from 'next/link';

export const metadata = {
  title: 'Critical Operations | FieldCore — Authorization Infrastructure',
  description: 'FieldCore governs authorization for high-consequence operational actions where an incorrect authorization decision carries irreversible consequences.',
};

const USE_CASES = [
  'High-consequence operational actions',
  'Multi-authority approval chains',
  'Institutional policy enforcement',
  'Audit-ready authorization records',
  'Authority scope enforcement',
];

export default function CriticalOperationsPage() {
  return (
    <MarketingShell>
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Critical Operations</div>
        <h1 className="mkt-hero-title">
          Authorization where<br />
          <em>errors are irreversible.</em>
        </h1>
        <p className="mkt-hero-sub">
          Some operational contexts require authorization infrastructure because the
          consequences of an incorrect decision cannot be undone. FieldCore is designed for
          institutions that need an explicit, deterministic, and auditable authorization
          path for consequential actions.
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

      <section className="mkt-section mkt-section-white" aria-labelledby="co-a-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">The authorization problem</p>
            <h2 id="co-a-heading" className="dv-sec-h2">
              The action is consequential.<br />The authority must be verified.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              In critical operational contexts, the authorization question arises because the
              action — if taken without verified authority — produces irreversible consequences.
              Institutional authority structures exist, but evaluating them explicitly at the
              point of action requires infrastructure built for that purpose.
            </p>
            <p className="dv-body" style={{ marginTop: 16 }}>
              FieldCore provides that infrastructure: evidence intake, human-verified authority
              records, deterministic evaluation, and a complete decision record for every
              authorization outcome.
            </p>
            <div className="dv-contract-group" role="list" aria-label="Critical operations authorization use cases">
              {USE_CASES.map(uc => (
                <span key={uc} className="dv-contract-pill" role="listitem">{uc}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mkt-section mkt-section-cream" aria-labelledby="co-b-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">The FieldCore principle</p>
            <h2 id="co-b-heading" className="dv-sec-h2">
              FieldCore does not invent authority.<br />It evaluates it.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              FieldCore does not create authority — it evaluates authority that already exists
              in institutional instruments and policy. The institution retains full control over
              the authority model, the policy context, and the responsibility for verification.
            </p>
            <p className="dv-body" style={{ marginTop: 16 }}>
              No AI is in the runtime authorization path. The evaluation is deterministic,
              explainable, and evidence-linked.
            </p>
          </div>
        </div>
      </section>

      <section className="mkt-section mkt-section-navy" aria-labelledby="co-cta-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Get started</p>
            <h2 id="co-cta-heading" className="dv-sec-h2 dv-sec-h2-light">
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
