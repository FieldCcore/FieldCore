'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';

// ── Surface definitions ───────────────────────────────────────────────────────
const SURFACES = [
  { id: 'evidence',     num: '01', label: 'Evidence' },
  { id: 'verification', num: '02', label: 'Verification' },
  { id: 'authority',    num: '03', label: 'Authority records' },
  { id: 'decisioning',  num: '04', label: 'Decisioning' },
  { id: 'proof',        num: '05', label: 'Decision evidence' },
];

const SURFACE_COPY = {
  evidence:     'The original document enters as evidence only. Nothing is evaluated until the process explicitly advances.',
  verification: 'AI-proposed candidates wait for human review. Only reviewer-confirmed values advance to the canonical record.',
  authority:    'Accepted candidates are assembled into a structured, versioned authority record your systems evaluate against.',
  decisioning:  'An incoming request is evaluated against verified authority and institutional policy by a deterministic engine.',
  proof:        'Every decision produces a complete, structured record — traceable to the evidence, authority, and policy that governed it.',
};

// ── Surface 01 — Evidence ─────────────────────────────────────────────────────
function EvidenceSurface({ active }) {
  const [highlighted, setHighlighted] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    setHighlighted(false);
    if (active) {
      timerRef.current = setTimeout(() => setHighlighted(true), 300);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [active]);

  return (
    <div className="plt-surface plt-surface-evidence">
      {/* Document row */}
      <div className="plt-doc-row">
        <div className="plt-doc-icon" aria-hidden="true">
          <span className="plt-doc-ext">PDF</span>
        </div>
        <div className="plt-doc-info">
          <p className="plt-doc-name">Durable Power of Attorney.pdf</p>
          <p className="plt-doc-meta">42 pages · Submitted Mar 12, 2025 · 14:03 UTC</p>
        </div>
      </div>

      {/* Request context */}
      <div className="plt-context-block">
        <p className="plt-context-label">Request context</p>
        <div className="plt-context-fields">
          <div className="plt-ctx-field">
            <span className="plt-ctx-k">Actor</span>
            <span className="plt-ctx-v">Sarah Mitchell</span>
          </div>
          <div className="plt-ctx-field">
            <span className="plt-ctx-k">Resource</span>
            <span className="plt-ctx-v">Morrison Family Trust</span>
          </div>
          <div className="plt-ctx-field">
            <span className="plt-ctx-k">Action</span>
            <span className="plt-ctx-v">Initiate wire transfer</span>
          </div>
          <div className="plt-ctx-field">
            <span className="plt-ctx-k">Amount</span>
            <span className="plt-ctx-v plt-mono">$275,000</span>
          </div>
        </div>
      </div>

      {/* Evidence region highlight */}
      <div className={`plt-ev-region${highlighted ? ' plt-ev-region--lit' : ''}`} aria-label="Evidence region: POA §7.2">
        <span className="plt-ev-tag" aria-hidden="true">§</span>
        <span className="plt-ev-ref">POA §7.2</span>
        <span className="plt-ev-note">Financial powers · Page 18</span>
      </div>

      <div className="plt-notice" role="note">
        <span className="plt-notice-icon" aria-hidden="true">⚠</span>
        The document is evidence. It is not yet a verified authority record.
      </div>
    </div>
  );
}

// ── Surface 02 — Verification ─────────────────────────────────────────────────
function VerificationSurface({ active }) {
  const [verified, setVerified] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    setVerified(false);
    if (active) {
      timerRef.current = setTimeout(() => setVerified(true), 800);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [active]);

  return (
    <div className="plt-surface plt-surface-verification">
      <div className="plt-boundary-label" role="note">
        AI proposed — candidates require human review before any authority record is updated.
      </div>

      <div className={`plt-verify-row${verified ? ' plt-verify-row--done' : ''}`}>
        <div className="plt-verify-fields">
          <div className="plt-vf-item">
            <span className="plt-vf-k">Field</span>
            <span className="plt-vf-v">Agent Role</span>
          </div>
          <div className="plt-vf-item">
            <span className="plt-vf-k">Candidate value</span>
            <span className="plt-vf-v">Authorized representative</span>
          </div>
          <div className="plt-vf-item">
            <span className="plt-vf-k">Source</span>
            <span className="plt-vf-v plt-mono">POA §7.2</span>
          </div>
        </div>

        {!verified ? (
          <div className="plt-verify-action" aria-label="Reviewer action pending">
            <span className="plt-verify-btn plt-verify-btn--pending">Verify</span>
            <span className="plt-verify-status">Awaiting reviewer</span>
          </div>
        ) : (
          <div className="plt-verify-action plt-verify-action--done" aria-label="Reviewer action completed">
            <span className="plt-verify-check" aria-hidden="true">✓</span>
            <span className="plt-verify-status plt-verify-status--done">Verified by reviewer</span>
          </div>
        )}
      </div>

      <div className="plt-ai-human-note" role="note">
        <p className="plt-ahn-ai">AI proposed</p>
        <div className="plt-ahn-sep" aria-hidden="true" />
        <p className="plt-ahn-human">Human verified</p>
      </div>
    </div>
  );
}

// ── Surface 03 — Authority records ────────────────────────────────────────────
const AUTHORITY_ROWS = [
  { k: 'Actor',     v: 'Sarah Mitchell' },
  { k: 'Authority', v: 'Durable Power of Attorney' },
  { k: 'Resource',  v: 'Morrison Family Trust' },
  { k: 'Evidence',  v: 'POA §7.2', mono: true },
  { k: 'Version',   v: 'Version 03', mono: true },
];

function AuthorityRecordsSurface({ active }) {
  const [revealedCount, setRevealedCount] = useState(0);
  const timersRef = useRef([]);

  useEffect(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setRevealedCount(0);
    if (!active) return;

    AUTHORITY_ROWS.forEach((_, i) => {
      const t = setTimeout(
        () => setRevealedCount(prev => Math.max(prev, i + 1)),
        200 + i * 60
      );
      timersRef.current.push(t);
    });
    return () => timersRef.current.forEach(clearTimeout);
  }, [active]);

  return (
    <div className="plt-surface plt-surface-authority">
      <div className="plt-authority-head">
        <span className="plt-authority-title">Verified authority record</span>
        <span className="plt-badge plt-badge-verified">Verified</span>
      </div>
      <div className="plt-authority-rows" aria-label="Verified authority record fields">
        {AUTHORITY_ROWS.map((row, i) => (
          <div
            key={row.k}
            className={`plt-auth-row${i < revealedCount ? ' plt-auth-row--visible' : ''}`}
            style={{ '--ri': i }}
          >
            <span className="plt-auth-k">{row.k}</span>
            <span className={`plt-auth-v${row.mono ? ' plt-mono' : ''}`}>{row.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Surface 04 — Decisioning ──────────────────────────────────────────────────
const DECISION_INPUTS = [
  { label: 'Actor',     value: 'Sarah Mitchell' },
  { label: 'Action',   value: 'Wire transfer' },
  { label: 'Resource', value: 'Morrison Family Trust' },
  { label: 'Authority', value: 'Durable Power of Attorney' },
  { label: 'Policy',   value: 'Private Wealth Transfer Policy' },
];

function DecisioningSurface({ active }) {
  const [phase, setPhase] = useState('idle'); // idle | evaluating | decided
  const timersRef = useRef([]);

  useEffect(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setPhase('idle');
    if (!active) return;

    const t1 = setTimeout(() => setPhase('evaluating'), 300);
    const t2 = setTimeout(() => setPhase('decided'), 1100);
    timersRef.current = [t1, t2];
    return () => timersRef.current.forEach(clearTimeout);
  }, [active]);

  return (
    <div className="plt-surface plt-surface-decisioning">
      <div className="plt-dec-layout">
        {/* Inputs column */}
        <div className="plt-dec-inputs" aria-label="Evaluation inputs">
          {DECISION_INPUTS.map((inp, i) => (
            <div
              key={inp.label}
              className={`plt-dec-input${phase !== 'idle' ? ' plt-dec-input--active' : ''}`}
              style={{ '--di': i }}
            >
              <span className="plt-dec-input-k">{inp.label}</span>
              <span className="plt-dec-input-v">{inp.value}</span>
            </div>
          ))}
        </div>

        {/* Connector lines */}
        <div
          className={`plt-dec-connector${phase !== 'idle' ? ' plt-dec-connector--active' : ''}`}
          aria-hidden="true"
        >
          <div className="plt-dec-connector-line" />
          <div className="plt-dec-connector-tip">→</div>
        </div>

        {/* Engine + result column */}
        <div className="plt-dec-engine-col">
          <div
            className={`plt-dec-engine${phase !== 'idle' ? ' plt-dec-engine--active' : ''}`}
            aria-label="FieldCore evaluation engine"
          >
            <span className="plt-dec-engine-label">FieldCore evaluation engine</span>
          </div>
          <div className="plt-dec-result-wrap">
            {phase === 'evaluating' && (
              <span className="plt-dec-evaluating" aria-live="polite">Evaluating…</span>
            )}
            {phase === 'decided' && (
              <div className="plt-dec-result" aria-live="polite">
                <span className="plt-decision-badge">Review required</span>
                <p className="plt-dec-reason">
                  Authority evidence is present, but the delegate role cannot be resolved
                  deterministically under the current institutional policy.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Surface 05 — Decision evidence ────────────────────────────────────────────
const PROOF_ROWS = [
  { k: 'Decision ID',        v: 'FC-D-938293',                         mono: true },
  { k: 'Request ID',         v: 'FC-394201',                           mono: true },
  { k: 'Authority version',  v: 'Version 03',                          mono: true },
  { k: 'Policy version',     v: 'Version 14.2',                        mono: true },
  { k: 'Evidence',           v: 'POA §7.2',                            mono: true },
  { k: 'Decision',           v: 'Review required',                     decision: true },
  { k: 'Timestamp',          v: '2024-03-15 09:42:11 UTC',             mono: true },
];

function DecisionEvidenceSurface({ active }) {
  const [revealedCount, setRevealedCount] = useState(0);
  const timersRef = useRef([]);

  useEffect(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setRevealedCount(0);
    if (!active) return;

    PROOF_ROWS.forEach((_, i) => {
      const t = setTimeout(
        () => setRevealedCount(prev => Math.max(prev, i + 1)),
        150 + i * 80
      );
      timersRef.current.push(t);
    });
    return () => timersRef.current.forEach(clearTimeout);
  }, [active]);

  return (
    <div className="plt-surface plt-surface-proof">
      <div className="plt-proof-head">
        <span className="plt-proof-title">Decision record</span>
        <span className="plt-proof-id plt-mono">FC-D-938293</span>
      </div>
      <div className="plt-proof-rows" aria-label="Decision record fields">
        {PROOF_ROWS.map((row, i) => (
          <div
            key={row.k}
            className={`plt-proof-row${i < revealedCount ? ' plt-proof-row--visible' : ''}`}
            style={{ '--pi': i }}
          >
            <span className="plt-proof-k">{row.k}</span>
            <span className={`plt-proof-v${row.mono ? ' plt-mono' : ''}${row.decision ? ' plt-proof-v--decision' : ''}`}>
              {row.v}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Surface map ───────────────────────────────────────────────────────────────
const SURFACE_COMPONENTS = {
  evidence:     EvidenceSurface,
  verification: VerificationSurface,
  authority:    AuthorityRecordsSurface,
  decisioning:  DecisioningSurface,
  proof:        DecisionEvidenceSurface,
};

// ── Main export ───────────────────────────────────────────────────────────────
export default function Platform() {
  const sectionRef   = useRef(null);
  const autoTimerRef = useRef(null);
  const [entered, setEntered]         = useState(false);
  const [activeId, setActiveId]       = useState('evidence');
  const [autoplayDone, setAutoplayDone] = useState(false);
  const [renderActive, setRenderActive] = useState('evidence'); // surface actually rendered

  // Transition state: null | { from, to }
  const [transition, setTransition] = useState(null);
  const transTimerRef = useRef(null);

  // ── IO entry ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!sectionRef.current) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setEntered(true); io.disconnect(); } },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, []);

  // ── Autoplay (once, after entry) ─────────────────────────────────────────
  useEffect(() => {
    if (!entered || autoplayDone) return;

    const ids = SURFACES.map(s => s.id);
    let idx = 0;

    function step() {
      idx++;
      if (idx >= ids.length) {
        setAutoplayDone(true);
        return;
      }
      autoTimerRef.current = setTimeout(() => {
        doTransition(ids[idx]);
        step();
      }, 2000);
    }

    autoTimerRef.current = setTimeout(() => {
      step();
    }, 2200); // initial dwell on evidence

    return () => { if (autoTimerRef.current) clearTimeout(autoTimerRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered]);

  // ── Surface transition ────────────────────────────────────────────────────
  const doTransition = useCallback((nextId) => {
    if (transTimerRef.current) clearTimeout(transTimerRef.current);
    setTransition({ leaving: true });
    transTimerRef.current = setTimeout(() => {
      setActiveId(nextId);
      setRenderActive(nextId);
      setTransition({ entering: true });
      transTimerRef.current = setTimeout(() => {
        setTransition(null);
      }, 250);
    }, 200);
  }, []);

  function handleSelect(id) {
    if (id === activeId) return;
    // Cancel autoplay permanently
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    setAutoplayDone(true);
    doTransition(id);
  }

  // ── Keyboard navigation ───────────────────────────────────────────────────
  function handleKeyDown(e, idx) {
    const len = SURFACES.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = SURFACES[(idx + 1) % len];
      handleSelect(next.id);
      document.getElementById(`plt-tab-${next.id}`)?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = SURFACES[(idx - 1 + len) % len];
      handleSelect(prev.id);
      document.getElementById(`plt-tab-${prev.id}`)?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleSelect(SURFACES[0].id);
      document.getElementById(`plt-tab-${SURFACES[0].id}`)?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = SURFACES[len - 1];
      handleSelect(last.id);
      document.getElementById(`plt-tab-${last.id}`)?.focus();
    }
  }

  useEffect(() => {
    return () => {
      if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
      if (transTimerRef.current) clearTimeout(transTimerRef.current);
    };
  }, []);

  const ActiveSurface = SURFACE_COMPONENTS[renderActive];

  const frameBodyClass = [
    'plt-frame-body',
    transition?.leaving  ? 'plt-frame-body--leaving'  : '',
    transition?.entering ? 'plt-frame-body--entering' : '',
  ].filter(Boolean).join(' ');

  return (
    <section
      id="platform"
      className={`plt-section${entered ? ' plt-entered' : ''}`}
      ref={sectionRef}
      aria-labelledby="plt-heading"
    >
      <div className="plt-inner">

        {/* ── Header ── */}
        <div className="plt-header plt-reveal">
          <p className="plt-eyebrow">The platform</p>
          <h2 id="plt-heading" className="plt-headline">
            Five surfaces. One controlled authorization path.
          </h2>
          <p className="plt-lead">
            Each surface in FieldCore keeps a distinct responsibility — evidence intake,
            candidate verification, authority records, deterministic evaluation, and
            decision proof — so no step bleeds into the next.
          </p>
        </div>

        {/* ── Two-column layout ── */}
        <div className="plt-layout" role="tablist" aria-label="Platform surfaces" aria-orientation="vertical">

          {/* ── Left rail ── */}
          <div className="plt-rail">
            {SURFACES.map((s, idx) => {
              const isActive = s.id === activeId;
              return (
                <button
                  key={s.id}
                  id={`plt-tab-${s.id}`}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="plt-panel"
                  className={`plt-rail-item${isActive ? ' plt-rail-item--active' : ''} plt-stagger`}
                  style={{ '--sti': idx }}
                  onClick={() => handleSelect(s.id)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  tabIndex={isActive ? 0 : -1}
                >
                  <span className="plt-rail-num" aria-hidden="true">{s.num}</span>
                  <span className="plt-rail-label">{s.label}</span>
                  {isActive && (
                    <p className="plt-rail-copy">{SURFACE_COPY[s.id]}</p>
                  )}
                </button>
              );
            })}
          </div>

          {/* ── Right frame ── */}
          <div
            id="plt-panel"
            role="tabpanel"
            aria-labelledby={`plt-tab-${activeId}`}
            className="plt-frame plt-frame-reveal"
          >
            {/* Frame header */}
            <div className="plt-frame-header">
              <span className="plt-frame-surface-name">
                {SURFACES.find(s => s.id === activeId)?.label}
              </span>
              <span className="plt-frame-status" aria-hidden="true">
                <span className="plt-frame-status-dot" />
                Live
              </span>
            </div>

            {/* Frame body */}
            <div className={frameBodyClass}>
              <ActiveSurface active={!transition?.leaving} />
            </div>
          </div>

        </div>{/* end plt-layout */}

        {/* ── Closing statement ── */}
        <div className="plt-close plt-reveal-late">
          <div className="plt-close-rule" aria-hidden="true" />
          <p className="plt-close-statement">
            FieldCore does not replace identity, core systems, or execution workflows.
            It gives them an authorization answer they can act on.
          </p>
          <Link href="/developers" className="plt-dev-link">
            Developer overview →
          </Link>
          <div className="plt-close-arrow" aria-hidden="true">↓</div>
        </div>

      </div>
    </section>
  );
}
