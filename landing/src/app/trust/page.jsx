import Link from 'next/link';
import MarketingShell from '@/components/MarketingShell';
import FieldCoreGlyph from '@/components/FieldCoreGlyph';
import { ASSURANCE_STATUS_ITEMS } from '@/data/assuranceData';

export const metadata = {
  title: 'Trust & Legal | FieldCore — Authorization Infrastructure',
  description: 'Trust and legal resources for FieldCore. Security posture, privacy, acceptable use, AI data use, and security reporting.',
  openGraph: {
    title: 'Trust & Legal | FieldCore — Authorization Infrastructure',
    description: 'Security posture, privacy, acceptable use, AI and data use, and security reporting for FieldCore.',
  },
  twitter: {
    card: 'summary',
    title: 'Trust & Legal | FieldCore — Authorization Infrastructure',
  },
};

const TRUST_RESOURCES = [
  {
    href: '/security-trust',
    label: 'Security & Trust',
    desc: 'Authorization security boundaries, institution isolation, human verification, and current assurance status.',
  },
  {
    href: '/ai-data-use',
    label: 'AI & Data Use',
    desc: 'Where AI may participate in the FieldCore workflow, the human verification boundary, and what AI does not do.',
  },
  {
    href: '/acceptable-use',
    label: 'Acceptable Use',
    desc: 'Permitted and prohibited uses of the FieldCore platform.',
  },
  {
    href: '/security-reporting',
    label: 'Security Reporting',
    desc: 'How to report a potential security vulnerability to the FieldCore team.',
  },
  {
    href: '/privacy',
    label: 'Privacy Policy',
    desc: 'How FieldCore collects, uses, and protects your personal information.',
  },
  {
    href: '/terms',
    label: 'Terms of Service',
    desc: 'Terms governing your use of the FieldCore platform.',
  },
];

export default function TrustPage() {
  return (
    <MarketingShell>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Trust &amp; Legal</div>
        <h1 className="mkt-hero-title">
          Trust resources for<br />
          <em>institutional buyers.</em>
        </h1>
        <p className="mkt-hero-sub">
          FieldCore publishes its security posture, data use practices, acceptable use policy,
          and legal documents so enterprise procurement and security teams can evaluate the
          platform against their requirements.
        </p>
        <div className="mkt-hero-ctas">
          <Link href="/contact" className="btn btn-sand btn-lg">
            Discuss your authorization use case
          </Link>
        </div>
      </section>

      {/* ── Resource index ────────────────────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="tr-index-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Resources</p>
            <h2 id="tr-index-heading" className="dv-sec-h2">
              What is available here.
            </h2>
          </div>
          <div className="dv-sec-content">
            <div className="tr-index-grid" role="list" aria-label="Trust and legal resources">
              {TRUST_RESOURCES.map(r => (
                <Link key={r.href} href={r.href} className="tr-index-card" role="listitem">
                  <div className="tr-index-label">{r.label}</div>
                  <p className="tr-index-desc">{r.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Assurance summary ─────────────────────────────────────────── */}
      <section className="mkt-section mkt-section-cream" aria-labelledby="tr-assurance-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="assurance-ring" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Assurance</p>
            <h2 id="tr-assurance-heading" className="dv-sec-h2">
              Where our assurance stands.
            </h2>
            <p className="dv-body" style={{ marginTop: 8 }}>
              FieldCore has not formally begun these assurance initiatives and does not currently
              claim certification, attestation, independent assurance, or regulatory compliance
              for them. Full detail is on the{' '}
              <Link href="/security-trust" style={{ color: 'var(--navy)', fontWeight: 600 }}>
                Security &amp; Trust
              </Link>{' '}
              page.
            </p>
          </div>
          <div className="dv-sec-content">
            <div className="tr-assurance-compact" aria-label="Assurance status summary">
              {ASSURANCE_STATUS_ITEMS.map(item => (
                <div key={item.num} className="tr-assurance-row">
                  <div className="glyph-wrap glyph-wrap-assurance glyph-wrap-sm">
                    <FieldCoreGlyph name={item.glyph} size={14} />
                  </div>
                  <span className="tr-assurance-name">{item.name}</span>
                  <span className="tr-assurance-status">{item.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Contractual materials ─────────────────────────────────────── */}
      <section className="mkt-section mkt-section-white" aria-labelledby="tr-contractual-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <div className="dv-sec-glyph">
              <div className="glyph-wrap glyph-wrap-subtle glyph-wrap-md">
                <FieldCoreGlyph name="institution-grid" size={20} />
              </div>
            </div>
            <p className="dv-sec-label">Contractual materials</p>
            <h2 id="tr-contractual-heading" className="dv-sec-h2">
              Enterprise procurement.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              Enterprise procurement requirements — including data processing agreements, security
              questionnaire responses, and vendor assessments — are handled through direct
              engagement with the FieldCore team.
            </p>
            <div className="tr-contractual-note">
              Data processing agreements, security questionnaires, and enterprise addenda are
              available through the FieldCore sales process. Contact us to begin that conversation.
            </div>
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
