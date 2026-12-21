import Link from 'next/link';
import MarketingShell from '@/components/MarketingShell';
import FieldCoreGlyph from '@/components/FieldCoreGlyph';

export const metadata = {
  title: 'AI & Data Use | FieldCore — Authorization Infrastructure',
  description: 'Where AI may participate in the FieldCore authorization workflow, the human verification boundary, runtime evaluation, and what AI does not do.',
  openGraph: {
    title: 'AI & Data Use | FieldCore — Authorization Infrastructure',
    description: 'Where AI may participate in the FieldCore authorization workflow, the human verification boundary, and what AI does not do.',
  },
  twitter: {
    card: 'summary',
    title: 'AI & Data Use | FieldCore — Authorization Infrastructure',
  },
};

const AI_DOES_NOT = [
  'Verify an Authority Instrument. Verification is performed by an authenticated human with the appropriate verification capability and an active review assignment.',
  'Make an authorization decision. The authorization engine evaluates structured rules against verified authority evidence. That evaluation is deterministic — the same inputs produce the same output.',
  'Modify or summarize completed decision history. Historical decision evidence is preserved as it was at the time of the completed evaluation.',
  'Access institutional data outside the scope of the current evaluation request.',
  'Train on customer data or decision history. Institution data is used to operate the platform — not to train models.',
];

export default function AiDataUsePage() {
  return (
    <MarketingShell>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">AI &amp; Data Use</div>
        <h1 className="mkt-hero-title">
          AI reads.<br />
          <em>Humans verify.</em>
        </h1>
        <p className="mkt-hero-sub">
          FieldCore uses AI in a bounded, supervised role. The authorization decision is
          deterministic — it follows rules, not model outputs.
        </p>
        <div className="mkt-hero-ctas">
          <Link href="/contact" className="btn btn-sand btn-lg">
            Discuss your authorization use case
          </Link>
        </div>
      </section>

      {/* ── Where AI may participate ──────────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="ai-participate-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="probe" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">AI participation</p>
            <h2 id="ai-participate-heading" className="dv-sec-h2">
              Where AI may participate.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              AI-assisted extraction may be used during the ingestion of an Authority Instrument
              to identify structured fields — such as the named principal, scope, conditions,
              and expiration — from an unstructured or semi-structured source document.
            </p>
            <p className="dv-body">
              This extraction is presented to a human verifier for review and confirmation.
              Extracted fields that have not been verified by a human do not enter the
              authorization evaluation.
            </p>
          </div>
        </div>
      </section>

      {/* ── Human verification boundary ───────────────────────────────── */}
      <section className="mkt-section mkt-section-cream" aria-labelledby="ai-human-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="human-gate" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Human verification boundary</p>
            <h2 id="ai-human-heading" className="dv-sec-h2">
              The boundary is a human decision.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              Authority verification is performed by an authenticated human with the appropriate
              verification capability and an active review assignment. AI and automated processes
              may assist with extraction but do not verify an Authority Instrument.
            </p>
            <p className="dv-body">
              The human verifier is responsible for confirming that the structured representation
              of the Authority Instrument is accurate before it is used in evaluation.
            </p>
          </div>
        </div>
      </section>

      {/* ── Runtime evaluation ────────────────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="ai-runtime-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="execution-arrow" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Runtime evaluation</p>
            <h2 id="ai-runtime-heading" className="dv-sec-h2">
              Evaluation is deterministic.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              When an authorization evaluation request is submitted, the authorization engine
              evaluates structured rules against verified authority evidence. The same inputs
              produce the same output. There is no model inference at evaluation time.
            </p>
            <p className="dv-body">
              Evaluation output identifies the authority basis, applicable conditions, and the
              authorization result — all drawn from verified, structured records.
            </p>
          </div>
        </div>
      </section>

      {/* ── What AI does not do ───────────────────────────────────────── */}
      <section className="mkt-section mkt-section-cream" aria-labelledby="ai-limits-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="boundary-frame" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Limits</p>
            <h2 id="ai-limits-heading" className="dv-sec-h2">
              What AI does not do in FieldCore.
            </h2>
          </div>
          <div className="dv-sec-content">
            <ul className="ai-limits-list" aria-label="AI limitations">
              {AI_DOES_NOT.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────── */}
      <section className="mkt-section mkt-section-navy" aria-labelledby="ai-cta-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <h2 id="ai-cta-heading" className="dv-sec-h2 dv-sec-h2-light">
              Questions about AI use?
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body dv-body-light">
              Security and procurement teams with specific questions about AI participation,
              data handling, or evaluation architecture should contact us directly.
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
