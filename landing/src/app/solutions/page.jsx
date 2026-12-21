import MarketingShell from '@/components/MarketingShell';
import Link from 'next/link';

export const metadata = {
  title: 'Solutions | FieldCore — Authorization Infrastructure',
  description: 'FieldCore authorization infrastructure is deployed for consequential actions across banking & wealth, healthcare, legal & corporate, and critical operations.',
};

const SECTORS = [
  {
    href: '/solutions/banking-wealth',
    label: 'Banking & Wealth',
    desc: 'Authorization for wire transfers, account changes, and financial actions governed by powers of attorney, trust instruments, and institutional policy.',
  },
  {
    href: '/solutions/healthcare',
    label: 'Healthcare',
    desc: 'Authorization for medical decisions, access directives, and consequential clinical actions governed by care directives, guardianship instruments, and institutional protocol.',
  },
  {
    href: '/solutions/legal-corporate',
    label: 'Legal & Corporate',
    desc: 'Authorization for corporate resolutions, signing authority, and legal actions governed by organizational authority instruments and institutional policy.',
  },
  {
    href: '/solutions/critical-operations',
    label: 'Critical Operations',
    desc: 'Authorization for high-consequence operational actions governed by institutional authority structures where an incorrect authorization decision carries irreversible consequences.',
  },
];

export default function SolutionsPage() {
  return (
    <MarketingShell>
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Solutions</div>
        <h1 className="mkt-hero-title">
          Authorization infrastructure<br />
          <em>for consequential decisions.</em>
        </h1>
        <p className="mkt-hero-sub">
          FieldCore governs the authorization path for institutions where consequential
          actions require explicit, evidence-backed, auditable decisions.
        </p>
      </section>

      <section className="mkt-section mkt-section-white" aria-labelledby="sol-sectors-heading">
        <div className="sol-sectors-inner">
          <h2 id="sol-sectors-heading" className="sol-sectors-h2">
            Authorization use cases by sector
          </h2>
          <div className="sol-sectors-grid">
            {SECTORS.map(s => (
              <Link key={s.href} href={s.href} className="sol-sector-card">
                <div className="sol-sector-label">{s.label}</div>
                <p className="sol-sector-desc">{s.desc}</p>
                <span className="sol-sector-arrow" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mkt-section mkt-section-navy" aria-labelledby="sol-cta-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Get started</p>
            <h2 id="sol-cta-heading" className="dv-sec-h2 dv-sec-h2-light">
              Discuss your authorization use case.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body dv-body-light">
              Enterprise deployment begins with defining the specific consequential action
              and institutional authority context being governed.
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
