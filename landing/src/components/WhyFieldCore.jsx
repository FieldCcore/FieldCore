'use client';
import { useEffect, useRef, useState } from 'react';

const GAP_SOURCES = [
  {
    id: 'instruments',
    label: 'Authority instruments',
    sub: 'Powers of attorney, directives, governance agreements',
  },
  {
    id: 'policy',
    label: 'Institutional policy',
    sub: 'Conditions, scope, and limits on authority',
  },
  {
    id: 'records',
    label: 'Systems of record',
    sub: 'Institutional context that governs the action',
  },
];

export default function WhyFieldCore() {
  const sectionRef = useRef(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setEntered(true); io.disconnect(); }
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="why-fieldcore"
      className={`wfc-section${entered ? ' wfc-entered' : ''}`}
      ref={sectionRef}
      aria-labelledby="wfc-heading"
    >
      <div className="wfc-inner">

        {/* Header */}
        <div className="wfc-header wfc-reveal">
          <p className="wfc-eyebrow">Why FieldCore exists</p>
          <h2 id="wfc-heading" className="wfc-headline">
            Identity tells you who someone is.<br />
            Authorization tells you what they may do.
          </h2>
          <p className="wfc-support">
            Identity systems establish who someone is and what systems they can access.
            FieldCore addresses a different question: whether that actor is authorized to
            perform this specific action against this specific resource under the authority
            and institutional policy that apply at that moment.
          </p>
        </div>

        {/* Identity vs Authorization distinction */}
        <div className="wfc-distinction wfc-reveal-mid" aria-label="Identity vs Authorization">
          <div className="wfc-dist-block">
            <p className="wfc-dist-label">Identity answers</p>
            <p className="wfc-dist-q">Who is this person?</p>
            <p className="wfc-dist-q">What systems may they access?</p>
          </div>
          <div className="wfc-dist-sep" aria-hidden="true" />
          <div className="wfc-dist-block wfc-dist-block--auth">
            <p className="wfc-dist-label">FieldCore answers</p>
            <p className="wfc-dist-q">Is this actor authorized to perform this action?</p>
            <p className="wfc-dist-q">Under what authority? Under what institutional policy?</p>
          </div>
        </div>

        {/* The authority gap */}
        <div className="wfc-gap wfc-reveal-mid" aria-labelledby="wfc-gap-heading">
          <h3 id="wfc-gap-heading" className="wfc-gap-heading">
            Critical authority still lives in documents, systems, and institutional knowledge.
          </h3>
          <p className="wfc-gap-body">
            Your systems can verify identity. They cannot consistently evaluate whether the
            authority an actor claims — drawn from agreements, directives, and institutional
            policy — actually permits the action being requested.
          </p>

          <div className="wfc-gap-sources" aria-label="Where authority lives today">
            {GAP_SOURCES.map((s) => (
              <div key={s.id} className="wfc-gap-source">
                <p className="wfc-gap-source-label">{s.label}</p>
                <p className="wfc-gap-source-sub">{s.sub}</p>
              </div>
            ))}
          </div>

          <p className="wfc-gap-note">
            A document is not an enforceable authorization model.
          </p>
        </div>

        {/* Closing */}
        <div className="wfc-closing wfc-reveal-late">
          <p className="wfc-closing-line">
            FieldCore does not replace identity systems.
          </p>
          <p className="wfc-closing-line">
            It answers the authorization question they do not.
          </p>
        </div>

      </div>
    </section>
  );
}
