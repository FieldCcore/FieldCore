'use client';
import { useState, useEffect, useRef } from 'react';

// ── Data (real values from Hero.jsx SCENARIOS.banking) ───────────────────────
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
};

const LINEAGE_REGIONS = [
  {
    id: 'request',
    num: '01',
    label: 'Request context',
    statement:
      'The actor, action, resource, and request context associated with the evaluation remain connected to the completed result.',
    fields: ['actor', 'action', 'resource'],
  },
  {
    id: 'authority',
    num: '02',
    label: 'Verified authority',
    statement:
      'The authority used in the evaluation remains identifiable alongside the decision evidence.',
    fields: ['authority', 'authorityVersion'],
  },
  {
    id: 'policy',
    num: '03',
    label: 'Policy / conditions',
    statement:
      'The policy or conditions used in the evaluation remain part of the decision context where that information exists.',
    fields: ['policy', 'policyVersion'],
  },
  {
    id: 'evidence',
    num: '04',
    label: 'Evidence references',
    statement:
      'Supporting evidence remains associated with the completed evaluation.',
    fields: ['evidence'],
  },
  {
    id: 'basis',
    num: '05',
    label: 'Decision basis',
    statement:
      'The completed record preserves the basis available for understanding how the result was reached.',
    fields: ['decision', 'basis'],
  },
];

// ── Field rows to render in the record ───────────────────────────────────────
const FIELD_ROWS = [
  { key: 'actor',            label: 'Actor',               value: RECORD.actor },
  { key: 'action',           label: 'Action',              value: RECORD.action },
  { key: 'resource',         label: 'Resource',            value: RECORD.resource },
  { key: 'authority',        label: 'Authority',           value: RECORD.authority },
  { key: 'authorityVersion', label: 'Authority version',   value: RECORD.authorityVersion, mono: true },
  { key: 'policy',           label: 'Policy',              value: RECORD.policy },
  { key: 'policyVersion',    label: 'Policy version',      value: RECORD.policyVersion,    mono: true },
  { key: 'evidence',         label: 'Evidence',            value: RECORD.evidence,         mono: true },
  { key: 'decision',         label: 'Decision',            value: RECORD.decision },
  { key: 'basis',            label: 'Basis',               value: RECORD.basis },
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function DecisionHistory() {
  const sectionRef    = useRef(null);
  const timersRef     = useRef([]);
  const firedRef      = useRef(false);

  const [entered,        setEntered]        = useState(false);
  const [showHeader,     setShowHeader]     = useState(false);
  const [showRecord,     setShowRecord]     = useState(false);
  const [revealedCount,  setRevealedCount]  = useState(0);
  const [showHistLine,   setShowHistLine]   = useState(false);
  const [showClosing,    setShowClosing]    = useState(false);
  const [activeRegionId, setActiveRegionId] = useState(null);

  // ── Entry animation via IntersectionObserver ─────────────────────────────
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !firedRef.current) {
          firedRef.current = true;
          setEntered(true);

          timersRef.current[0] = setTimeout(() => setShowHeader(true),    0);
          timersRef.current[1] = setTimeout(() => setShowRecord(true),    400);
          timersRef.current[2] = setTimeout(() => setRevealedCount(1),    600);
          timersRef.current[3] = setTimeout(() => setRevealedCount(2),    750);
          timersRef.current[4] = setTimeout(() => setRevealedCount(3),    900);
          timersRef.current[5] = setTimeout(() => setRevealedCount(4),    1050);
          timersRef.current[6] = setTimeout(() => setRevealedCount(5),    1200);
          timersRef.current[7] = setTimeout(() => setShowHistLine(true),  1400);
          timersRef.current[8] = setTimeout(() => setShowClosing(true),   1500);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      timersRef.current.forEach((t) => t && clearTimeout(t));
    };
  }, []);

  // ── Active region helpers ────────────────────────────────────────────────
  const activeRegion = activeRegionId
    ? LINEAGE_REGIONS.find((r) => r.id === activeRegionId)
    : null;

  function isFieldActive(key) {
    return activeRegion ? activeRegion.fields.includes(key) : false;
  }

  function handleRegionEnter(id) { setActiveRegionId(id); }
  function handleRegionLeave()   { setActiveRegionId(null); }

  return (
    <section
      id="decision-history"
      className="dh-section"
      ref={sectionRef}
      aria-labelledby="dh-heading"
    >
      <div className="dh-inner">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className={`dh-header${showHeader ? ' dh-header--visible' : ''}`}>
          <p className="dh-eyebrow">Decision history</p>
          <h2 id="dh-heading" className="dh-h2">
            Know what was decided.<br />Know what it was based on.
          </h2>
          <p className="dh-support">
            Completed authorization evaluations preserve the evidence and context behind the result,
            giving institutions a clear record of the basis used when the decision was made.
          </p>
        </div>

        {/* ── Lineage label ───────────────────────────────────────────────── */}
        <p className={`dh-lineage-label${showRecord ? ' dh-lineage-label--visible' : ''}`}>
          Decision lineage
        </p>

        {/* ── Lineage layout ──────────────────────────────────────────────── */}
        <div className="dh-layout">

          {/* ── Left: five lineage regions ────────────────────────────────── */}
          <ol className="dh-regions" aria-label="Lineage regions">
            {LINEAGE_REGIONS.map((region, i) => {
              const isRevealed = i < revealedCount;
              const isActive   = activeRegionId === region.id;

              return (
                <li
                  key={region.id}
                  className={[
                    'dh-region',
                    isRevealed ? 'dh-region--visible' : '',
                    isActive   ? 'dh-region--active'  : '',
                  ].filter(Boolean).join(' ')}
                  role="button"
                  tabIndex={isRevealed ? 0 : -1}
                  aria-pressed={isActive}
                  onMouseEnter={() => handleRegionEnter(region.id)}
                  onMouseLeave={handleRegionLeave}
                  onFocus={()   => handleRegionEnter(region.id)}
                  onBlur={handleRegionLeave}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveRegionId(isActive ? null : region.id);
                    }
                  }}
                >
                  <span className="dh-region-num">{region.num}</span>
                  <span className="dh-region-label">{region.label}</span>
                  <p className="dh-region-statement">{region.statement}</p>
                </li>
              );
            })}
          </ol>

          {/* ── SVG connectors (desktop only) ─────────────────────────────── */}
          <div className="dh-connectors" aria-hidden="true">
            <svg
              className="dh-connectors-svg"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
            >
              {LINEAGE_REGIONS.map((region, i) => {
                const isDrawn  = i < revealedCount;
                const isActive = activeRegionId === region.id;
                return (
                  <line
                    key={region.id}
                    className={[
                      'dh-connector',
                      isDrawn  ? 'dh-connector--drawn'  : '',
                      isActive ? 'dh-connector--active' : '',
                    ].filter(Boolean).join(' ')}
                    data-index={i}
                    x1="0%"
                    y1={`${(i * 20) + 10}%`}
                    x2="100%"
                    y2={`${(i * 20) + 10}%`}
                  />
                );
              })}
            </svg>
          </div>

          {/* ── Right: completed decision record ──────────────────────────── */}
          <div
            className={`dh-record${showRecord ? ' dh-record--visible' : ''}`}
            role="region"
            aria-label="Completed authorization evaluation"
          >
            <div className="dh-record-header">
              <span className="dh-record-status">Completed evaluation</span>
              <span className="dh-record-id">
                {RECORD.identifierLabel}: <span className="dh-record-id-value">{RECORD.identifierValue}</span>
              </span>
            </div>

            <div className="dh-fields">
              {FIELD_ROWS.map(({ key, label, value, mono }) => (
                <div
                  key={key}
                  className={[
                    'dh-field',
                    isFieldActive(key) ? 'dh-field--active' : '',
                    key === 'decision' ? 'dh-field--decision' : '',
                  ].filter(Boolean).join(' ')}
                >
                  <span className="dh-field-label">{label}</span>
                  <span className={`dh-field-value${mono ? ' dh-field-value--mono' : ''}`}>
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>{/* /dh-layout */}

        {/* ── Historical-state line ────────────────────────────────────────── */}
        <p className={`dh-hist-line${showHistLine ? ' dh-hist-line--visible' : ''}`}>
          Historical decision evidence is preserved as recorded rather than rewritten.
        </p>

        {/* ── Closing ─────────────────────────────────────────────────────── */}
        <div className={`dh-closing${showClosing ? ' dh-closing--visible' : ''}`}>
          <p className="dh-closing-lead">
            A completed decision should keep its context.
          </p>
          <p className="dh-closing-sub">
            FieldCore preserves the evidence behind completed evaluations so institutions can
            understand the basis of a historical result without rewriting the decision evidence.
          </p>
        </div>

      </div>{/* /dh-inner */}
    </section>
  );
}
