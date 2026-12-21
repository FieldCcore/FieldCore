import MarketingShell from '@/components/MarketingShell';
import CommercialModel from '@/components/CommercialModel';
import Link from 'next/link';

export const metadata = {
  title: 'Commercial model | FieldCore — Authorization Infrastructure',
  description: 'FieldCore commercial terms follow the authorization use case, not a seat count. Enterprise terms shaped around the authorization scope and operating requirements.',
};

export default function PricingPage() {
  return (
    <MarketingShell>
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Commercial model</div>
        <h1 className="mkt-hero-title">
          Pricing follows the<br />
          <em>authorization problem.</em>
        </h1>
        <p className="mkt-hero-sub">
          FieldCore is designed for institution-level deployment. Commercial terms are
          shaped around the authorization use cases being introduced, the scope of the
          environment, and the operating requirements surrounding those decisions.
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
      <CommercialModel />
    </MarketingShell>
  );
}
