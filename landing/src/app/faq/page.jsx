import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import FaqAccordion from '@/components/FaqAccordion';

export const metadata = {
  title: 'FAQ | FieldCore — Authorization Infrastructure',
  description:
    'Answers to common questions about FieldCore authorization infrastructure — how it differs from identity management, where AI participates, how authority is verified, and how commercial terms are structured.',
  openGraph: {
    title: 'FAQ | FieldCore — Authorization Infrastructure',
    description:
      'Common questions about FieldCore: authorization infrastructure for consequential institutional actions, identity, authority, policy, and authorization decisions.',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'FAQ | FieldCore — Authorization Infrastructure',
    description:
      'Common questions about FieldCore authorization infrastructure for consequential institutional actions.',
  },
};

export default function FaqPage() {
  return (
    <>
      <Nav />
      <main className="fq-page-main">
        <div className="fq-page-wrapper">
          <div className="fq-page-inner">

            {/* ── Intro ── */}
            <div className="fq-page-intro">
              <p className="fq-eyebrow">Frequently asked questions</p>
              <h1 className="fq-page-h1">
                The questions behind the authorization layer.
              </h1>
              <p className="fq-page-support">
                FieldCore introduces a distinct authorization layer between identity,
                institutional authority, policy, and the systems that execute consequential
                actions. These are the questions institutions usually need answered to
                understand where that layer fits.
              </p>
            </div>

            {/* ── Accordion — shared component, h2 questions (h1 is page title) ── */}
            <FaqAccordion headingLevel={2} idPrefix="fqp" />

          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
