import MarketingShell from '@/components/MarketingShell';
import Link from 'next/link';

export const metadata = {
  title: 'About | FieldCore — Authorization Infrastructure',
  description: 'FieldCore builds authorization infrastructure for consequential institutional actions — the class of decisions where getting authority wrong produces irreversible harm.',
};

export default function AboutPage() {
  return (
    <MarketingShell>
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" aria-hidden="true" />
        <div className="mkt-hero-eyebrow">About</div>
        <h1 className="mkt-hero-title">
          Know who is authorized.<br />
          <em>Before the action happens.</em>
        </h1>
        <p className="mkt-hero-sub">
          FieldCore builds authorization infrastructure for consequential institutional
          actions — the class of decisions where getting authority wrong produces
          irreversible harm.
        </p>
      </section>

      <section className="mkt-section mkt-section-white" aria-labelledby="about-a-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">The problem</p>
            <h2 id="about-a-heading" className="dv-sec-h2">
              Authority is documented.<br />The problem is evaluation.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              Institutions face authorization questions when consequential actions are
              requested by a person or system claiming authority over a resource. The
              authority may be documented — in a power of attorney, a trust directive,
              a corporate resolution, a clinical order — but evaluating that authority
              deterministically at the point of action is not a solved problem.
            </p>
            <p className="dv-body" style={{ marginTop: 16 }}>
              FieldCore is built to govern that evaluation: from the original evidence,
              through human-verified authority records, to a deterministic decision with
              auditable decision evidence.
            </p>
          </div>
        </div>
      </section>

      <section className="mkt-section mkt-section-cream" aria-labelledby="about-b-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">The approach</p>
            <h2 id="about-b-heading" className="dv-sec-h2">
              AI reads. Humans verify.<br />Rules evaluate.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body">
              FieldCore separates three responsibilities that are often conflated: reading
              authority evidence, verifying it, and evaluating authorization requests against
              it. AI assists with candidate extraction. Institutional reviewers establish the
              verified record. A deterministic rules engine evaluates requests.
            </p>
            <p className="dv-body" style={{ marginTop: 16 }}>
              No AI is in the runtime authorization path. The decision is explainable,
              evidence-linked, and auditable.
            </p>
          </div>
        </div>
      </section>

      <section className="mkt-section mkt-section-navy" aria-labelledby="about-c-heading">
        <div className="dv-sec-wrap">
          <div className="dv-sec-meta">
            <p className="dv-sec-label">Get in touch</p>
            <h2 id="about-c-heading" className="dv-sec-h2 dv-sec-h2-light">
              Discuss your authorization use case.
            </h2>
          </div>
          <div className="dv-sec-content">
            <p className="dv-body dv-body-light">
              FieldCore is enterprise infrastructure. Deployment begins with understanding
              the specific consequential action and authority context being governed.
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
