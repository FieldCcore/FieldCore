import Link from 'next/link';
import MarketingShell from '@/components/MarketingShell';
import FieldCoreGlyph from '@/components/FieldCoreGlyph';

export const metadata = {
  title: 'Developers | FieldCore — Authorization Infrastructure',
  description: 'FieldCore supports machine-to-machine authorization evaluation using machine credentials. Controlled access, deterministic runtime evaluation, and execution remaining in the institution\'s existing systems.',
  openGraph: {
    title: 'Developers | FieldCore — Authorization Infrastructure',
    description: 'Machine-to-machine authorization evaluation. Controlled rollout. Deterministic evaluation. Execution stays in existing systems.',
  },
  twitter: {
    card: 'summary',
    title: 'Developers | FieldCore — Authorization Infrastructure',
  },
};

const CONTRACT_ELEMENTS = [
  'Actor',
  'Action',
  'Resource',
  'Verified authority',
  'Policy / conditions',
  'Request context',
];

const EVAL_CHAIN = [
  'Evidence',
  'Human verification',
  'Verified authority',
  'Deterministic evaluation',
  'Authorization decision',
];

export default function DevelopersPage() {
  return (
    <MarketingShell>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Developers</div>
        <h1 className="mkt-hero-title">
          Bring authorization to<br />
          <em>the point of action.</em>
        </h1>
        <p className="mkt-hero-sub">
          FieldCore is designed to let institutional systems evaluate whether an action is
          authorized before execution. Machine-to-machine access remains controlled, while
          the authorization model stays explicit: actor, action, resource, authority, policy,
          conditions, and request context.
        </p>
        <div className="mkt-hero-ctas">
          <Link href="/contact" className="btn btn-sand btn-lg">
            Discuss your authorization use case
          </Link>
          <Link href="/#how-it-works" className="dv-ghost-cta">
            See how authorization works
          </Link>
        </div>
      </section>

      {/* ── Section A: Authorization contract ────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="dv-a-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Authorization contract</p>
            <h2 id="dv-a-heading" className="dv-sec-h2">
              The request is specific.<br />The decision should be too.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              An authorization evaluation is anchored to the actor, action, resource,
              authority, policy, conditions, and request context that govern the requested action.
            </p>
            <div className="dv-contract-group" role="list" aria-label="Authorization contract elements">
              {CONTRACT_ELEMENTS.map(label => (
                <span key={label} className="dv-contract-pill" role="listitem">{label}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Section B: Machine access ─────────────────────────────────── */}
      <section className="mkt-section mkt-section-cream" aria-labelledby="dv-b-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="machine-link" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Machine access</p>
            <h2 id="dv-b-heading" className="dv-sec-h2">
              Designed for system-to-system evaluation.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              FieldCore supports machine-to-machine authorization evaluation using machine
              credentials. External evaluation access is currently under controlled rollout
              and is not generally available.
            </p>
            <div className="dv-status-row" role="list" aria-label="Machine access status">
              <span className="dv-status-tag" role="listitem">Machine credentials</span>
              <span className="dv-status-tag dv-status-notice" role="listitem">Controlled rollout</span>
              <span className="dv-status-tag dv-status-notice" role="listitem">Not generally available</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section C: Evaluation ─────────────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="dv-c-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="decision-diamond" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Evaluation</p>
            <h2 id="dv-c-heading" className="dv-sec-h2">
              Runtime authorization should be deterministic.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              AI can assist with reading authority evidence and producing candidate structured
              information. Human verification establishes verified authority. Runtime
              authorization evaluation is deterministic.
            </p>
            <ol className="dv-eval-chain" aria-label="Evaluation sequence">
              {EVAL_CHAIN.map((step, i) => (
                <li key={step} className="dv-eval-step">
                  <span className="dv-eval-step-label">{step}</span>
                  {i < EVAL_CHAIN.length - 1 && (
                    <span className="dv-eval-arrow" aria-hidden="true">→</span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── Section D: Execution boundary ────────────────────────────── */}
      <section className="mkt-section mkt-section-cream" aria-labelledby="dv-d-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="execution-arrow" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Execution boundary</p>
            <h2 id="dv-d-heading" className="dv-sec-h2">
              FieldCore stops at the authorization decision.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              FieldCore evaluates the authorization question and returns the result. The
              institution's existing system remains responsible for executing the underlying action.
            </p>
            <div
              className="dv-exec-diagram"
              role="img"
              aria-label="FieldCore produces the authorization decision. An execution boundary separates it from the existing system, which handles action execution."
            >
              <div className="dv-exec-panel">
                <p className="dv-exec-panel-title">FieldCore</p>
                <p className="dv-exec-panel-sub">Authorization decision</p>
              </div>
              <div className="dv-exec-divider" aria-hidden="true">
                <span className="dv-exec-divider-line" />
                <span className="dv-exec-divider-label">Execution boundary</span>
                <span className="dv-exec-divider-line" />
              </div>
              <div className="dv-exec-panel">
                <p className="dv-exec-panel-title">Existing system</p>
                <p className="dv-exec-panel-sub">Action execution</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section E: Decision context ───────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="dv-e-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Decision context</p>
            <h2 id="dv-e-heading" className="dv-sec-h2">
              The result keeps its basis.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              Completed authorization evaluations preserve the structured context and supporting
              evidence associated with the result, giving institutions a record of the basis
              used for that completed evaluation.
            </p>
            <nav className="dv-resource-links" aria-label="Related resources">
              <Link href="/implementation" className="dv-resource-link">
                Implementation model →
              </Link>
              <Link href="/security-trust" className="dv-resource-link">
                Security &amp; Trust →
              </Link>
            </nav>
          </div>
        </div>
      </section>

      {/* ── Section F: Availability ───────────────────────────────────── */}
      <section className="mkt-section mkt-section-navy dv-avail-section" aria-labelledby="dv-f-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label dv-sec-label-dim">Availability</p>
            <h2 id="dv-f-heading" className="dv-sec-h2 dv-sec-h2-light">
              Controlled access before general availability.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body dv-body-light">
              External evaluation access is currently under controlled rollout. FieldCore does
              not currently present a self-service developer platform, public SDK, public
              sandbox, or generally available API documentation on this site.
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
