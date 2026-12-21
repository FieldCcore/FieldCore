import MarketingShell from '@/components/MarketingShell';
import ContactForm from '@/components/ContactForm';
import FieldCoreGlyph from '@/components/FieldCoreGlyph';

export const metadata = {
  title: 'Contact FieldCore | Talk with the Team',
  description: 'Get in touch with the FieldCore team for sales, support, partnerships, press, or general inquiries.',
};

const CONTACT_ITEMS = [
  {
    glyph: 'signal',
    label: 'General inquiries',
    value: 'hello@getfieldcore.com',
  },
  {
    glyph: 'interlock',
    label: 'Sales & partnerships',
    value: 'sales@getfieldcore.com',
  },
  {
    glyph: 'lifeline',
    label: 'Account support',
    value: 'support@getfieldcore.com',
  },
  {
    glyph: 'editorial-page',
    label: 'Press & media',
    value: 'press@getfieldcore.com',
  },
];

export default function ContactPage() {
  return (
    <MarketingShell>
      {/* Hero */}
      <section className="mkt-hero">
        <div className="mkt-hero-bg-lines" />
        <div className="mkt-hero-eyebrow">Contact</div>
        <h1 className="mkt-hero-title">
          Talk with the<br />
          <em>FieldCore team.</em>
        </h1>
        <p className="mkt-hero-sub">
          Sales, support, partnerships, or press — we respond to every inquiry.
        </p>
      </section>

      {/* Contact layout */}
      <section className="mkt-section mkt-section-white">
        <div className="contact-layout">
          {/* Left: info */}
          <div>
            <div className="contact-info-title">Get in touch.</div>
            <p className="contact-info-body">
              Whether you're discussing an authorization use case, need account support, or have a
              partnership inquiry — use the form or reach out directly to the relevant team.
            </p>
            <div className="contact-info-items">
              {CONTACT_ITEMS.map((item) => (
                <div key={item.label} className="contact-info-item">
                  <div className="contact-info-icon glyph-wrap glyph-wrap-sand glyph-wrap-md">
                    <FieldCoreGlyph name={item.glyph} size={18} />
                  </div>
                  <div>
                    <div className="contact-info-label">{item.label}</div>
                    <div className="contact-info-value">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: form */}
          <ContactForm />
        </div>
      </section>
    </MarketingShell>
  );
}
