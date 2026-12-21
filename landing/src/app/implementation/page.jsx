import MarketingShell from '@/components/MarketingShell';
import Implementation from '@/components/Implementation';
import Link from 'next/link';

export const metadata = {
  title: 'Implementation | FieldCore — Authorization Infrastructure',
  description: 'Start with one authorization boundary. Define the action, authority, and institutional responsibility, then validate and expand deliberately.',
};

export default function ImplementationPage() {
  return (
    <MarketingShell>
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">Implementation</div>
        <h1 className="mkt-hero-title">
          Start with one boundary.<br />
          <em>Expand from there.</em>
        </h1>
        <p className="mkt-hero-sub">
          Enterprise implementation begins by defining the action, resource, authority,
          and institutional responsibilities that govern a specific decision, then
          validating how that decision fits into the systems already in place.
        </p>
        <div className="mkt-hero-ctas">
          <Link href="/contact" className="btn btn-sand btn-lg">
            Discuss your authorization use case
          </Link>
          <Link href="/pricing" className="dv-ghost-cta">
            See the commercial model
          </Link>
        </div>
      </section>
      <Implementation />
    </MarketingShell>
  );
}
