import Link from 'next/link';
import MarketingShell from '@/components/MarketingShell';
import FieldCoreGlyph from '@/components/FieldCoreGlyph';
import { ASSURANCE_STATUS_ITEMS } from '@/data/assuranceData';

export const metadata = {
  title: 'Security & Trust | FieldCore — Authorization Infrastructure',
  description: 'FieldCore is designed around explicit authorization security boundaries: institutional data isolation, human verification, capability separation, machine access, and execution. Security and assurance evaluated from controls that exist.',
  openGraph: {
    title: 'Security & Trust | FieldCore — Authorization Infrastructure',
    description: 'Authorization security boundaries, human verification, institutional isolation, capability separation, and current assurance status.',
  },
  twitter: {
    card: 'summary',
    title: 'Security & Trust | FieldCore — Authorization Infrastructure',
  },
};

const BOUNDARIES = [
  'Institution boundary',
  'Human verification boundary',
  'Capability boundary',
  'Machine access boundary',
  'Execution boundary',
];

const ASSURANCE_STEPS = [
  'Implemented control',
  'Evidence',
  'Framework mapping',
  'Independent assurance',
  'Public claim',
];


export default function SecurityTrustPage() {
  return (
    <MarketingShell>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Security &amp; Trust</div>
        <h1 className="mkt-hero-title">
          Authorization is a<br />
          <em>security boundary.</em>
        </h1>
        <p className="mkt-hero-sub">
          FieldCore is designed around explicit boundaries between institutional data, human
          verification, authorization capabilities, machine access, and execution. Security and
          assurance should be evaluated from the controls that exist and the evidence that
          supports them.
        </p>
        <div className="mkt-hero-ctas">
          <Link href="/contact" className="btn btn-sand btn-lg">
            Discuss your authorization use case
          </Link>
        </div>
      </section>

      {/* ── Section H: Assurance (position 2) ────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="st-h-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Assurance</p>
            <h2 id="st-h-heading" className="dv-sec-h2">
              Where our assurance stands
            </h2>
          </div>
          <div className="dv-sec-content">
            <ul className="st-asm-list" aria-label="Assurance status items">
              {ASSURANCE_STATUS_ITEMS.map(item => (
                <li key={item.num} className="st-asm-item">
                  <div className="glyph-wrap glyph-wrap-assurance glyph-wrap-sm">
                    <FieldCoreGlyph name={item.glyph} size={14} />
                  </div>
                  <span className="st-asm-num" aria-hidden="true">{item.num}</span>
                  <div className="st-asm-header">
                    <span className="st-asm-name">{item.name}</span>
                    <span className="st-asm-status">{item.status}</span>
                  </div>
                  <p className="st-asm-desc">{item.desc}</p>
                </li>
              ))}
            </ul>
            <p className="st-asm-disclosure">
              FieldCore has not formally begun these assurance initiatives and does not currently
              claim certification, attestation, independent assurance, or regulatory compliance
              for them.
            </p>
            <h3 className="st-assurance-subheading">Evidence before claims.</h3>
            <ol className="st-assurance-chain" aria-label="Assurance progression">
              {ASSURANCE_STEPS.map((step, i) => (
                <li key={step} className="st-assurance-step">
                  <span className="st-assurance-step-label">{step}</span>
                  {i < ASSURANCE_STEPS.length - 1 && (
                    <span className="st-assurance-arrow" aria-hidden="true">→</span>
                  )}
                </li>
              ))}
            </ol>
            <p className="dv-body">
              The security architecture described on this page reflects product controls and
              authorization boundaries and is not a substitute for independent compliance
              assessment or certification.
            </p>
          </div>
        </div>
      </section>

      {/* ── Section A: Security architecture ─────────────────────────── */}
      <section className="mkt-section mkt-section-cream" aria-labelledby="st-a-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="boundary-frame" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Security architecture</p>
            <h2 id="st-a-heading" className="dv-sec-h2">
              Make the authorization boundary explicit.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              FieldCore separates the authorization decision from identity, institutional authority,
              machine access, and execution so each responsibility remains within a clearly defined
              boundary.
            </p>
            <div className="st-boundary-group" role="list" aria-label="Authorization security boundaries">
              {BOUNDARIES.map(label => (
                <span key={label} className="st-boundary-pill" role="listitem">{label}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Section C: Human verification ────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="st-c-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="human-gate" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Human verification</p>
            <h2 id="st-c-heading" className="dv-sec-h2">
              Institutional authority remains human-controlled.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              Authority verification is performed by an authenticated human with the appropriate
              verification capability and an active review assignment. AI and automated processes
              may assist with extraction, but they do not verify an Authority Instrument.
            </p>
          </div>
        </div>
      </section>

      {/* ── Section B: Institution boundary ──────────────────────────── */}
      <section className="mkt-section mkt-section-cream" aria-labelledby="st-b-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="institution-grid" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Institution boundary</p>
            <h2 id="st-b-heading" className="dv-sec-h2">
              Institutional data stays institution-scoped.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              FieldCore&rsquo;s authorization model keeps each institution&rsquo;s data and decisions
              isolated within its own institutional context.
            </p>
          </div>
        </div>
      </section>

      {/* ── Section D: Capability model ──────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="st-d-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="capability-split" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Capability model</p>
            <h2 id="st-d-heading" className="dv-sec-h2">
              Verification and evaluation are separate responsibilities.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              FieldCore distinguishes authority verification from authorization evaluation so
              institutions can assign those capabilities independently rather than assuming every
              user has the same authority.
            </p>
          </div>
        </div>
      </section>

      {/* ── Section E: Machine access ─────────────────────────────────── */}
      <section className="mkt-section mkt-section-cream" aria-labelledby="st-e-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="machine-link" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Machine access</p>
            <h2 id="st-e-heading" className="dv-sec-h2">
              External evaluation remains controlled.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              Machine-to-machine authorization evaluation uses machine credentials. External
              evaluation access is currently under controlled rollout and is not generally available.
            </p>
            <div className="dv-status-row" role="list" aria-label="Machine access status">
              <span className="dv-status-tag" role="listitem">Machine credentials</span>
              <span className="dv-status-tag dv-status-notice" role="listitem">Controlled rollout</span>
              <span className="dv-status-tag dv-status-notice" role="listitem">Not generally available</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section F: Execution ──────────────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="st-f-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="execution-arrow" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Execution</p>
            <h2 id="st-f-heading" className="dv-sec-h2">
              Authorization does not become execution.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              FieldCore evaluates whether the requested action is authorized. The institution&rsquo;s
              existing system remains responsible for executing the underlying action.
            </p>
          </div>
        </div>
      </section>

      {/* ── Section G: Decision history ───────────────────────────────── */}
      <section className="mkt-section mkt-section-cream" aria-labelledby="st-g-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="history-loop" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Decision history</p>
            <h2 id="st-g-heading" className="dv-sec-h2">
              Preserve the basis behind completed decisions.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              Completed authorization evaluations preserve the structured context and supporting
              evidence associated with the result. Historical decision evidence remains connected
              to the basis used for that completed evaluation rather than being rewritten.
            </p>
          </div>
        </div>
      </section>

      {/* ── Section I: Regulated environments ────────────────────────── */}
      <section className="mkt-section mkt-section-navy st-regulated-section" aria-labelledby="st-i-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label dv-sec-label-dim">Regulated environments</p>
            <h2 id="st-i-heading" className="dv-sec-h2 dv-sec-h2-light">
              Designed for environments where authorization has to be explicit.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body dv-body-light">
              FieldCore is intended for institutions where consequential actions depend on explicit
              authority, policy, responsibility, and evidence. Government and regulated environments
              may impose additional security, compliance, procurement, or assurance requirements
              that must be evaluated separately for each deployment.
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
