'use client';
import { useEffect, useRef, useState } from 'react';

const CHAIN_STATES = [
  {
    id: 'control',
    num: '01',
    label: 'Implemented control',
    statement: 'Start with a control or product behavior that actually exists.',
    tags: ['Product behavior', 'Access boundary', 'Verification rule', 'Authorization logic', 'Decision evidence'],
  },
  {
    id: 'evidence',
    num: '02',
    label: 'Evidence',
    statement: 'Document how the control operates and retain evidence that supports the claim being made.',
    tags: ['Control description', 'System behavior', 'Configuration evidence', 'Decision records', 'Operating evidence'],
  },
  {
    id: 'mapping',
    num: '03',
    label: 'Framework mapping',
    statement: 'Map established controls to applicable framework or regulatory requirements without treating the mapping itself as certification.',
    tags: [],
  },
  {
    id: 'assurance',
    num: '04',
    label: 'Independent assurance',
    statement: 'Where independent assessment is required, the resulting report, attestation, or certification must come from the appropriate external process.',
    tags: [],
  },
  {
    id: 'claim',
    num: '05',
    label: 'Public claim',
    statement: 'Publish only the status that the underlying evidence and assurance process actually support.',
    tags: [],
  },
];

export default function ComplianceAssurance() {
  const sectionRef = useRef(null);
  const timersRef = useRef([]);
  const [entered, setEntered] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [showHeader, setShowHeader] = useState(false);
  const [showStatus, setShowStatus] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !entered) {
          setEntered(true);

          const t0 = setTimeout(() => setShowHeader(true), 0);
          const t1 = setTimeout(() => setRevealedCount(1), 400);
          const t2 = setTimeout(() => setRevealedCount(2), 700);
          const t3 = setTimeout(() => setRevealedCount(3), 1000);
          const t4 = setTimeout(() => setRevealedCount(4), 1300);
          const t5 = setTimeout(() => setRevealedCount(5), 1600);
          const t6 = setTimeout(() => setShowStatus(true), 1900);

          timersRef.current = [t0, t1, t2, t3, t4, t5, t6];
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      timersRef.current.forEach(clearTimeout);
    };
  }, [entered]);

  return (
    <section
      id="compliance-assurance"
      className="asm-section"
      ref={sectionRef}
      aria-labelledby="asm-heading"
    >
      <div className="asm-inner">

        {/* Header */}
        <div className={`asm-header${showHeader ? ' asm-header--visible' : ''}`}>
          <p className="asm-eyebrow">Compliance &amp; assurance</p>
          <h2 id="asm-heading" className="asm-h2">
            Evidence before claims.<br />Assurance without ambiguity.
          </h2>
          <p className="asm-support">
            Enterprise assurance depends on knowing what is implemented, what has been evidenced, and what has been independently verified. FieldCore keeps those states distinct rather than treating framework names as marketing badges.
          </p>
        </div>

        {/* Chain label */}
        <p className={`asm-chain-label${showHeader ? ' asm-chain-label--visible' : ''}`}>
          How assurance claims should progress
        </p>

        {/* The five-state chain */}
        <ol className="asm-chain" aria-label="Assurance evidence chain">
          {CHAIN_STATES.map((state, i) => (
            <li
              key={state.id}
              className={`asm-state${i < revealedCount ? ' asm-state--visible' : ''}${state.id === 'claim' ? ' asm-state--culmination' : ''}`}
            >
              {/* Connector line before states 02–05 */}
              {i > 0 && (
                <div
                  className={`asm-connector${i < revealedCount ? ' asm-connector--visible' : ''}`}
                  aria-hidden="true"
                />
              )}
              <div className="asm-state-inner">
                <span className="asm-state-num">{state.num}</span>
                <h3 className="asm-state-label">{state.label}</h3>
                <p className="asm-state-statement">{state.statement}</p>
                {state.tags.length > 0 && (
                  <div className="asm-state-tags" aria-label="Examples">
                    {state.tags.map(tag => (
                      <span key={tag} className="asm-tag">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>

        {/* Current public status */}
        <div
          className={`asm-status${showStatus ? ' asm-status--visible' : ''}`}
          aria-label="Current public status"
        >
          <h3 className="asm-status-heading">Current public status</h3>
          <p className="asm-status-main">
            FieldCore does not currently claim any external certification or attestation.
          </p>
          <p className="asm-status-sub">
            The security architecture described on this page reflects product controls and boundaries. It is not a substitute for independent compliance assessment or certification.
          </p>
        </div>

        {/* Closing */}
        <div className={`asm-closing${showStatus ? ' asm-closing--visible' : ''}`}>
          <p className="asm-closing-line">
            The assurance claim should never be stronger than the evidence behind it.
          </p>
          <p className="asm-closing-sub">
            FieldCore separates implemented controls from external assurance so institutions can evaluate each on its actual status.
          </p>
        </div>

      </div>
    </section>
  );
}
