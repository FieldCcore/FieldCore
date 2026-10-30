'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const SCOPE_FACTORS = [
  {
    id: 'use-case',
    num: '01',
    label: 'Authorization use case',
    statement:
      'The commercial scope begins with the consequential action FieldCore is being introduced to govern.',
    concepts: ['Action', 'Resource', 'Authority', 'Decision boundary'],
  },
  {
    id: 'institutional',
    num: '02',
    label: 'Institutional scope',
    statement:
      'Commercial structure can reflect how broadly the authorization model is introduced across the institution.',
    concepts: ['Business unit', 'Department', 'Operating environment', 'Authorization boundary'],
  },
  {
    id: 'evaluation',
    num: '03',
    label: 'Evaluation activity',
    statement:
      'Authorization activity may inform commercial structure as the volume and operational importance of evaluation grows.',
    concepts: ['Evaluation activity', 'Decision volume', 'Operational criticality'],
  },
  {
    id: 'implementation',
    num: '04',
    label: 'Implementation requirements',
    statement:
      'The systems, authority model, policy context, and implementation boundary affect the scope of an enterprise deployment.',
    concepts: ['Authorization model', 'System boundary', 'Authority structure', 'Policy context'],
  },
  {
    id: 'operating',
    num: '05',
    label: 'Operating requirements',
    statement:
      'Commercial terms can reflect the operational requirements surrounding the authorization environment.',
    concepts: ['Environment scope', 'Support expectations', 'Institutional requirements'],
  },
];

const AGREEMENT_CONCEPTS = [
  'Authorization scope',
  'Institutional scope',
  'Commercial structure',
  'Expansion path',
];

const BUYING_CONCEPTS = [
  'Authority model',
  'Deterministic evaluation',
  'Decision evidence',
  'Institutional control',
];

export default function CommercialModel() {
  const sectionRef = useRef(null);
  const timersRef  = useRef([]);
  const firedRef   = useRef(false);

  const [showHeader,    setShowHeader]    = useState(false);
  const [showLabel,     setShowLabel]     = useState(false);
  const [showOrigin,    setShowOrigin]    = useState(false);
  const [showRail,      setShowRail]      = useState(false);
  const [factorCount,   setFactorCount]   = useState(0);
  const [showAgreement, setShowAgreement] = useState(false);
  const [showBuying,    setShowBuying]    = useState(false);
  const [showClosing,   setShowClosing]   = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !firedRef.current) {
          firedRef.current = true;

          function add(fn, d) {
            const id = setTimeout(fn, d);
            timersRef.current.push(id);
          }

          add(() => setShowHeader(true),     0);
          add(() => setShowLabel(true),    360);
          add(() => setShowOrigin(true),   480);
          add(() => setShowRail(true),     600);
          add(() => setFactorCount(1),     640);
          add(() => setFactorCount(2),     760);
          add(() => setFactorCount(3),     880);
          add(() => setFactorCount(4),    1000);
          add(() => setFactorCount(5),    1120);
          add(() => setShowAgreement(true), 1360);
          add(() => setShowBuying(true),   1640);
          add(() => setShowClosing(true),  1860);
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -40px 0px' }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  return (
    <section
      id="commercial-model"
      className="cm-section"
      ref={sectionRef}
      aria-labelledby="cm-heading"
    >
      <div className="cm-inner">

        {/* ── Header ── */}
        <div className={`cm-header${showHeader ? ' cm-header--on' : ''}`}>
          <p className="cm-eyebrow">Commercial model</p>
          <h2 id="cm-heading" className="cm-h2">
            Pricing follows the authorization problem.<br />
            Not the number of seats.
          </h2>
          <p className="cm-support">
            FieldCore is designed for institution-level deployment. Commercial terms are
            shaped around the authorization use cases being introduced, the scope of the
            environment, and the operating requirements surrounding those decisions.
          </p>
        </div>

        {/* ── Model label ── */}
        <p
          className={`cm-model-label${showLabel ? ' cm-model-label--on' : ''}`}
          aria-label="Section: How commercial scope is defined"
        >
          How commercial scope is defined
        </p>

        {/* ── Architecture model ── */}
        <div
          className="cm-arch"
          role="region"
          aria-label="Commercial scope model"
        >

          {/* Authorization boundary — origin */}
          <div
            className={`cm-origin${showOrigin ? ' cm-origin--on' : ''}`}
            aria-label="Authorization boundary: origin of commercial scope"
          >
            <div className="cm-origin-left">
              <span className="cm-origin-eyebrow">Origin</span>
              <span className="cm-origin-label">Authorization boundary</span>
            </div>
            <span className="cm-origin-note">
              The starting point for commercial scope
            </span>
          </div>

          {/* Factors zone with animated rail */}
          <div className="cm-factors-zone">
            <div
              className={`cm-rail${showRail ? ' cm-rail--on' : ''}`}
              aria-hidden="true"
            />

            <ol
              className="cm-factors"
              aria-label="Commercial scope dimensions"
            >
              {SCOPE_FACTORS.map((f, i) => (
                <li
                  key={f.id}
                  className={`cm-factor${i < factorCount ? ' cm-factor--on' : ''}`}
                  data-factor-id={f.id}
                >
                  <span className="cm-factor-num" aria-hidden="true">{f.num}</span>
                  <div className="cm-factor-body">
                    <span className="cm-factor-label">{f.label}</span>
                    <p className="cm-factor-stmt">{f.statement}</p>
                    <ul
                      className="cm-factor-concepts"
                      aria-label={`Scope dimensions for ${f.label}`}
                    >
                      {f.concepts.map(c => (
                        <li key={c} className="cm-concept">{c}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Enterprise agreement — commercial output */}
          <div
            className={`cm-agreement${showAgreement ? ' cm-agreement--on' : ''}`}
            role="region"
            aria-label="Enterprise agreement"
          >
            <div className="cm-agreement-inner">
              <div className="cm-agreement-left">
                <span className="cm-agreement-tag">Enterprise agreement</span>
                <p className="cm-agreement-sub">
                  Commercial terms are defined around the institution&apos;s authorization
                  scope rather than a generic seat-based software tier.
                </p>
              </div>
              <ul
                className="cm-agreement-concepts"
                aria-label="Enterprise agreement components"
              >
                {AGREEMENT_CONCEPTS.map(c => (
                  <li key={c} className="cm-agr-concept">{c}</li>
                ))}
              </ul>
            </div>
          </div>

        </div>{/* /cm-arch */}

        {/* ── What the institution is buying ── */}
        <div
          className={`cm-buying${showBuying ? ' cm-buying--on' : ''}`}
          role="region"
          aria-label="What the institution is buying"
        >
          <p className="cm-buying-label">What the institution is buying</p>
          <div className="cm-buying-body">
            <p className="cm-buying-primary">
              A governed authorization capability around consequential actions.
            </p>
            <ul
              className="cm-buying-concepts"
              aria-label="Authorization capability components"
            >
              {BUYING_CONCEPTS.map(c => (
                <li key={c} className="cm-buying-concept">{c}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── Closing + CTA ── */}
        <div className={`cm-closing${showClosing ? ' cm-closing--on' : ''}`}>
          <div className="cm-closing-rule" aria-hidden="true" />
          <p className="cm-closing-lead">
            The commercial model follows the authorization boundary.
          </p>
          <p className="cm-closing-sub">
            Start with the actions that matter most. Expand the scope as the institution
            brings more consequential decisions under explicit authorization control.
          </p>
          <div
            className="cm-cta-row"
            role="group"
            aria-label="Next steps"
          >
            <Link
              href="/contact"
              className="btn btn-sand btn-lg"
            >
              Discuss your authorization use case
            </Link>
            <Link
              href="#how-it-works"
              className="cm-cta-text"
            >
              See how FieldCore works
            </Link>
          </div>
        </div>

      </div>{/* /cm-inner */}
    </section>
  );
}
