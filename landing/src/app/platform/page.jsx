import MarketingShell from '@/components/MarketingShell';
import Platform from '@/components/Platform';
import How from '@/components/How';
import Link from 'next/link';

export const metadata = {
  title: 'Platform | FieldCore — Authorization Infrastructure',
  description: 'Five surfaces. One controlled authorization path. Evidence intake, human verification, authority records, deterministic evaluation, and decision proof.',
};

export default function PlatformPage() {
  return (
    <MarketingShell>
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Platform</div>
        <h1 className="mkt-hero-title">
          Authorization infrastructure<br />
          <em>for consequential actions.</em>
        </h1>
        <p className="mkt-hero-sub">
          FieldCore governs the authorization path from evidence intake through human
          verification, authority records, deterministic evaluation, and explainable
          decision proof — so each step remains under institutional control.
        </p>
        <div className="mkt-hero-ctas">
          <Link href="/contact" className="btn btn-sand btn-lg">
            Discuss your authorization use case
          </Link>
          <Link href="/implementation" className="dv-ghost-cta">
            See the implementation model
          </Link>
        </div>
      </section>
      <Platform />
      <How />
    </MarketingShell>
  );
}
