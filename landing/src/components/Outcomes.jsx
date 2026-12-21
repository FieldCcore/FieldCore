'use client';
import { useState, useEffect, useRef } from 'react';

// ── Outcome definitions ───────────────────────────────────────────────────────
const OUTCOMES = [
  {
    id: 'explainable',
    short: 'Explainable',
    label: 'Explainable decisions',
    statement:
      'A result stays connected to the authority, policy, request context, and reasoning used to reach it.',
    emphasizedFields: ['decision', 'basis', 'authority', 'evidence', 'policy'],
  },
  {
    id: 'consistent',
    short: 'Consistent',
    label: 'Consistent evaluation',
    statement:
      'Structured authorization inputs can be evaluated through the same deterministic decision logic instead of relying on an improvised interpretation each time.',
    emphasizedFields: ['actor', 'action', 'resource', 'authority', 'policy'],
    indicator: 'Deterministic evaluation',
  },
  {
    id: 'controlled',
    short: 'Controlled',
    label: 'Institutional control',
    statement:
      "Verification stays with authorized human reviewers, while access to authorization capabilities remains scoped to the institution's users.",
    emphasizedFields: ['verifiedBy', 'requestedBy'],
  },
  {
    id: 'preserved',
    short: 'Preserved',
    label: 'Preserved decision history',
    statement:
      'Completed evaluations retain the authority, policy, request context, and evidence behind the result so the institution can reconstruct what happened later.',
    emphasizedFields: ['identifier', 'evidence', 'status'],
  },
];

// ── Decision record (from Hero.jsx SCENARIOS.banking — real values only) ─────
const RECORD = {
  identifierLabel: 'Request ID',
  identifierValue: 'FC-394201',
  actor: 'Sarah Mitchell',
  action: 'Initiate wire transfer',
  resource: 'Morrison Family Trust',
  authority: 'Durable Power of Attorney',
  authorityVersion: 'Version 03',
  evidence: 'POA §7.2',
  policy: 'Private Wealth Transfer Policy',
  policyVersion: 'Version 14.2',
  decision: 'Review required',
  basis:
    'Authority evidence is present, but the delegate role cannot be resolved deterministically under the current institutional policy.',
  verifiedBy: 'Institutional reviewer',
  requestedBy: 'Institutional user',
  status: 'Completed',
};

// ── Outcomes component ────────────────────────────────────────────────────────
export default function Outcomes() {
  const [activeId, setActiveId] = useState('explainable');
  const [entered, setEntered] = useState(false);
  const [activeFields, setActiveFields] = useState([]);
  const sectionRef = useRef(null);
  const timerRefs = useRef([]);

  // IO entry animation
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !entered) {
          setEntered(true);

          // 1000ms: record enters (opacity via CSS class)
          // 1000ms: first outcome activates
          const t1 = setTimeout(() => {
            setActiveFields(OUTCOMES[0].emphasizedFields);
          }, 1000);
          timerRefs.current.push(t1);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      timerRefs.current.forEach(clearTimeout);
    };
  }, [entered]);

  // When active outcome changes, crossfade emphasized fields
  function handleSelect(id) {
    if (id === activeId) return;
    setActiveId(id);
    setActiveFields([]);
    const t = setTimeout(() => {
      const outcome = OUTCOMES.find((o) => o.id === id);
      if (outcome) setActiveFields(outcome.emphasizedFields);
    }, 150);
    timerRefs.current.push(t);
  }

  // Keyboard navigation on tablist
  function handleKeyDown(e, idx) {
    const ids = OUTCOMES.map((o) => o.id);
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      handleSelect(ids[(idx + 1) % ids.length]);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      handleSelect(ids[(idx - 1 + ids.length) % ids.length]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleSelect(ids[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      handleSelect(ids[ids.length - 1]);
    }
  }

  const activeOutcome = OUTCOMES.find((o) => o.id === activeId);
  const isActive = (fieldKey) => activeFields.includes(fieldKey);

  return (
    <section
      id="outcomes"
      className="out-section"
      ref={sectionRef}
      aria-labelledby="out-heading"
    >
      <div className="out-inner">
        {/* ── Section header ── */}
        <div className={`out-header${entered ? ' out-header--entered' : ''}`}>
          <p className="out-eyebrow">Outcomes</p>
          <h2 id="out-heading" className="out-headline">
            A clearer authorization decision.
            <br />
            A stronger record behind it.
          </h2>
          <p className="out-support">
            FieldCore connects verified authority, institutional policy, request context, and
            deterministic evaluation so institutions can understand how a result was reached and
            preserve the evidence behind it.
          </p>
        </div>

        {/* ── Framing label ── */}
        <p className={`out-framing-label${entered ? ' out-framing-label--entered' : ''}`}>
          What the authorization record makes possible
        </p>

        {/* ── Main layout: markers + record ── */}
        <div className="out-layout">
          {/* ── Outcome markers (tablist) ── */}
          <div
            className={`out-markers${entered ? ' out-markers--entered' : ''}`}
            role="tablist"
            aria-label="Decision outcomes"
          >
            {OUTCOMES.map((outcome, idx) => (
              <button
                key={outcome.id}
                role="tab"
                id={`out-tab-${outcome.id}`}
                aria-selected={activeId === outcome.id}
                aria-controls="out-outcome-panel"
                tabIndex={activeId === outcome.id ? 0 : -1}
                className={`out-marker${activeId === outcome.id ? ' out-marker--active' : ''} out-marker--stagger-${idx}`}
                onClick={() => handleSelect(outcome.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              >
                <span className="out-marker-short">{outcome.short}</span>
                <span className="out-marker-label">{outcome.label}</span>
              </button>
            ))}

            {/* ── Outcome panel (below markers on desktop) ── */}
            <div
              id="out-outcome-panel"
              role="tabpanel"
              aria-labelledby={`out-tab-${activeId}`}
              className="out-outcome-panel"
            >
              <p className="out-outcome-label">{activeOutcome?.label}</p>
              <p className="out-outcome-statement">{activeOutcome?.statement}</p>
            </div>
          </div>

          {/* ── Decision record ── */}
          <div className={`out-record-wrap${entered ? ' out-record-wrap--entered' : ''}`}>
            {/* Consistent indicator badge */}
            {activeId === 'consistent' && (
              <div className="out-indicator" aria-label="Deterministic evaluation indicator">
                Deterministic evaluation
              </div>
            )}

            <div
              className="out-record"
              role="region"
              aria-label="Authorization decision record"
            >
              {/* Header */}
              <div className="out-record-header">
                <span className={`out-record-status${isActive('status') ? ' out-field--active' : ''}`}>
                  {RECORD.status}
                </span>
                <span className={`out-record-id${isActive('identifier') ? ' out-field--active' : ''}`}>
                  {RECORD.identifierLabel}: {RECORD.identifierValue}
                </span>
              </div>

              {/* Actor */}
              <div className={`out-field${isActive('actor') ? ' out-field--active' : ''}`}>
                <span className="out-field-label">Actor</span>
                <span className="out-field-value">{RECORD.actor}</span>
              </div>

              {/* Action */}
              <div className={`out-field${isActive('action') ? ' out-field--active' : ''}`}>
                <span className="out-field-label">Requested action</span>
                <span className="out-field-value">{RECORD.action}</span>
              </div>

              {/* Resource */}
              <div className={`out-field${isActive('resource') ? ' out-field--active' : ''}`}>
                <span className="out-field-label">Resource</span>
                <span className="out-field-value">{RECORD.resource}</span>
              </div>

              {/* Authority */}
              <div className={`out-field${isActive('authority') ? ' out-field--active' : ''}`}>
                <span className="out-field-label">Authority</span>
                <span className="out-field-value">{RECORD.authority}</span>
              </div>

              {/* Authority version */}
              <div className={`out-field out-field--sub${isActive('authority') ? ' out-field--active' : ''}`}>
                <span className="out-field-label">Authority version</span>
                <span className="out-field-value out-field-value--mono">{RECORD.authorityVersion}</span>
              </div>

              {/* Evidence */}
              <div className={`out-field${isActive('evidence') ? ' out-field--active' : ''}`}>
                <span className="out-field-label">Evidence</span>
                <span className="out-field-value out-field-value--mono">{RECORD.evidence}</span>
              </div>

              {/* Policy */}
              <div className={`out-field${isActive('policy') ? ' out-field--active' : ''}`}>
                <span className="out-field-label">Policy</span>
                <span className="out-field-value">{RECORD.policy}</span>
              </div>

              {/* Policy version */}
              <div className={`out-field out-field--sub${isActive('policy') ? ' out-field--active' : ''}`}>
                <span className="out-field-label">Policy version</span>
                <span className="out-field-value out-field-value--mono">{RECORD.policyVersion}</span>
              </div>

              {/* Decision */}
              <div className={`out-field out-field--decision${isActive('decision') ? ' out-field--active' : ''}`}>
                <span className="out-field-label">Decision</span>
                <span className="out-field-value">{RECORD.decision}</span>
              </div>

              {/* Basis */}
              <div className={`out-field out-field--basis${isActive('basis') ? ' out-field--active' : ''}`}>
                <span className="out-field-label">Basis</span>
                <span className="out-field-value">{RECORD.basis}</span>
              </div>

              {/* Verified by */}
              <div className={`out-field${isActive('verifiedBy') ? ' out-field--active' : ''}`}>
                <span className="out-field-label">Verified by</span>
                <span className="out-field-value">{RECORD.verifiedBy}</span>
              </div>

              {/* Requested by */}
              <div className={`out-field${isActive('requestedBy') ? ' out-field--active' : ''}`}>
                <span className="out-field-label">Requested by</span>
                <span className="out-field-value">{RECORD.requestedBy}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Closing ── */}
        <div className={`out-closing${entered ? ' out-closing--entered' : ''}`}>
          <p className="out-closing-line">
            The result is more than a decision.
          </p>
          <p className="out-closing-support">
            It is a record of the authority, policy, context, and evidence behind it.
          </p>
        </div>
      </div>
    </section>
  );
}
