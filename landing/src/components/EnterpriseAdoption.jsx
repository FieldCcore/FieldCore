'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const STAGES = [
  {
    num: '01',
    label: 'Define the boundary',
    body: 'Choose the specific action and resource where an authorization decision is required.',
  },
  {
    num: '02',
    label: 'Map authority',
    body: 'Identify the evidence and institutional context that establish whether the actor may perform that action.',
  },
  {
    num: '03',
    label: 'Assign responsibility',
    body: 'Define which institution-authorized users may verify authority and which users or systems may request authorization evaluations.',
  },
  {
    num: '04',
    label: 'Validate and expand',
    body: 'Check representative scenarios before expanding scope. Once the authorization boundary is understood, additional actions and authorities can be modeled deliberately.',
  },
];

const COMMERCIAL_CONCEPTS = [
  { label: 'Authorization scope', sub: 'The specific action and resource being governed' },
  { label: 'Institutional scope', sub: 'How broadly the model is introduced across the institution' },
  { label: 'Enterprise agreement', sub: 'Commercial terms shaped around the authorization use case' },
];

export default function EnterpriseAdoption() {
  const sectionRef = useRef(null);
  const timersRef = useRef([]);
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

  useEffect(() => {
    return () => { timersRef.current.forEach(clearTimeout); };
  }, []);

  return (
    <section
      id="enterprise"
      className={`ea-section${entered ? ' ea-entered' : ''}`}
      ref={sectionRef}
      aria-labelledby="ea-heading"
    >
      <div className="ea-inner">

        {/* Header */}
        <div className="ea-header ea-reveal">
          <p className="ea-eyebrow">Enterprise adoption</p>
          <h2 id="ea-heading" className="ea-headline">
            Start with one authorization boundary.<br />
            Expand from there.
          </h2>
          <p className="ea-support">
            Enterprise implementation begins by defining the action, resource, authority,
            and institutional responsibilities that govern a decision — then validating how
            that decision fits into the systems already in place.
          </p>
        </div>

        {/* Implementation stages */}
        <div className="ea-stages ea-reveal-mid" aria-label="Implementation stages">
          {STAGES.map((stage) => (
            <div key={stage.num} className="ea-stage">
              <span className="ea-stage-num" aria-hidden="true">{stage.num}</span>
              <div className="ea-stage-content">
                <p className="ea-stage-label">{stage.label}</p>
                <p className="ea-stage-body">{stage.body}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Commercial model */}
        <div className="ea-commercial ea-reveal-mid" aria-label="Commercial model">
          <div className="ea-commercial-header">
            <p className="ea-commercial-eyebrow">Commercial model</p>
            <p className="ea-commercial-headline">
              Pricing follows the authorization problem. Not the number of seats.
            </p>
            <p className="ea-commercial-body">
              Commercial terms are shaped around the authorization use cases being
              introduced, the scope of the institution's environment, and the operating
              requirements surrounding those decisions.
            </p>
          </div>
          <div className="ea-commercial-concepts" aria-label="Commercial scope concepts">
            {COMMERCIAL_CONCEPTS.map((c) => (
              <div key={c.label} className="ea-commercial-concept">
                <p className="ea-commercial-concept-label">{c.label}</p>
                <p className="ea-commercial-concept-sub">{c.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="ea-cta-row ea-reveal-late">
          <div className="ea-closing-text">
            <p className="ea-closing-lead">
              Start with a bounded authorization problem. Expand only when the model is understood.
            </p>
          </div>
          <Link href="/contact" className="btn btn-sand btn-lg">
            Discuss your authorization use case
          </Link>
        </div>

      </div>
    </section>
  );
}
