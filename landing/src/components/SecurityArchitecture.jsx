'use client';
import { useEffect, useRef, useState } from 'react';

const BOUNDARIES = [
  {
    id: 'institution',
    num: '01',
    label: 'Institution boundary',
    statement: "Each institution's data and authorization decisions are isolated from other institutions.",
    mapRegion: 'outer-enclosure',
  },
  {
    id: 'verification',
    num: '02',
    label: 'Human verification boundary',
    statement: "Only an authenticated human with the verification capability and an active review assignment can verify an Authority Instrument.\nAI and automated processes cannot verify authority.",
    mapRegion: 'verification-gate',
  },
  {
    id: 'capability',
    num: '03',
    label: 'Capability boundary',
    statement: 'Authority verification and authorization evaluation are separate capabilities granted to institutional users.',
    mapRegion: 'capability-split',
  },
  {
    id: 'machine',
    num: '04',
    label: 'Machine access boundary',
    statement: 'Machine access to external authorization evaluation uses authenticated machine credentials and remains under controlled rollout.',
    statusLabel: 'Not generally available',
    mapRegion: 'machine-edge',
  },
  {
    id: 'execution',
    num: '05',
    label: 'Execution boundary',
    statement: "FieldCore returns an authorization decision. The institution's existing systems remain responsible for executing the underlying action.",
    mapRegion: 'execution-edge',
  },
];

export default function SecurityArchitecture() {
  const sectionRef = useRef(null);
  const timersRef = useRef([]);
  const [entered, setEntered] = useState(false);
  const [activeId, setActiveId] = useState(null);

  // Animation state flags
  const [showHeader, setShowHeader] = useState(false);
  const [showOuterA, setShowOuterA] = useState(false);
  const [showOuterB, setShowOuterB] = useState(false);
  const [showInner, setShowInner] = useState(false);
  const [showGate, setShowGate] = useState(false);
  const [showCapSplit, setShowCapSplit] = useState(false);
  const [showMachineEdge, setShowMachineEdge] = useState(false);
  const [showExecBoundary, setShowExecBoundary] = useState(false);
  const [listVisible, setListVisible] = useState([false, false, false, false, false]);

  // IO entry
  useEffect(() => {
    if (!sectionRef.current) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setEntered(true); io.disconnect(); } },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, []);

  // Animation sequence
  useEffect(() => {
    if (!entered) return;

    function addTimer(fn, delay) {
      const t = setTimeout(fn, delay);
      timersRef.current.push(t);
    }

    addTimer(() => setShowHeader(true), 0);
    addTimer(() => setShowOuterA(true), 400);
    addTimer(() => setShowOuterB(true), 600);
    addTimer(() => setShowInner(true), 700);
    addTimer(() => setShowGate(true), 900);
    addTimer(() => setShowCapSplit(true), 1050);
    addTimer(() => setShowMachineEdge(true), 1200);
    addTimer(() => setShowExecBoundary(true), 1350);

    // Boundary list stagger (1200ms base + 80ms each)
    BOUNDARIES.forEach((_, i) => {
      addTimer(() => {
        setListVisible(prev => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      }, 1600 + i * 80);
    });

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [entered]);

  const handleBoundaryInteraction = (id) => setActiveId(prev => prev === id ? null : id);
  const handleBoundaryKeyDown = (e, id) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleBoundaryInteraction(id);
    }
  };

  return (
    <section
      id="security-architecture"
      className="sec-section"
      ref={sectionRef}
    >
      <div className="sec-inner">
        {/* Header */}
        <div className={`sec-header${showHeader ? ' sec-header--entered' : ''}`}>
          <p className="sec-eyebrow">Security architecture</p>
          <h2 className="sec-headline">
            Authorization is a security boundary.<br />
            FieldCore makes it explicit.
          </h2>
          <p className="sec-support">
            FieldCore separates institutional data, human verification,
            authorization capabilities, machine access, and execution so
            consequential actions are evaluated within clearly defined boundaries.
          </p>
        </div>

        {/* Map label */}
        <p className="sec-map-label">Security boundaries around authorization</p>

        {/* Two-column layout: map + list */}
        <div className="sec-body">
          {/* Architecture map */}
          <div
            className={`sec-map${showOuterA ? ' sec-map--entered' : ''}${activeId ? ` sec-map--highlight-${activeId}` : ''}`}
            role="region"
            aria-label="Authorization security boundary map"
          >
            {/* Institution A — outer enclosure */}
            <div className={`sec-enclosure-a${showOuterA ? ' sec-enclosure-a--entered' : ''}`}>
              <div className="sec-enclosure-a-label" aria-hidden="true">
                <span className="sec-region-num">01</span> Institution A
              </div>

              {/* Inner authorization environment */}
              <div className={`sec-auth-env${showInner ? ' sec-auth-env--entered' : ''}`}>
                <div className="sec-auth-env-label" aria-hidden="true">Authorization environment</div>

                {/* AI extraction — stops before gate */}
                <div className={`sec-ai-row${showInner ? ' sec-ai-row--entered' : ''}`} aria-hidden="true">
                  <span className="sec-ai-chip">AI extraction</span>
                  <span className="sec-ai-arrow">→</span>
                  <span className="sec-ai-candidate">Candidate authority</span>
                  <span className="sec-ai-stop">STOPS HERE</span>
                </div>

                {/* Verification gate */}
                <div className={`sec-gate${showGate ? ' sec-gate--entered' : ''}${activeId === 'verification' ? ' sec-gate--active' : ''}`}>
                  <div className="sec-gate-label" aria-hidden="true">
                    <span className="sec-region-num">02</span> Verification gate
                  </div>
                  <div className="sec-gate-rows">
                    <div className="sec-gate-row">
                      <span className="sec-gate-check" aria-hidden="true">✓</span>
                      Authenticated human
                    </div>
                    <div className="sec-gate-row">
                      <span className="sec-gate-check" aria-hidden="true">✓</span>
                      Verification capability
                    </div>
                    <div className="sec-gate-row">
                      <span className="sec-gate-check" aria-hidden="true">✓</span>
                      Active review assignment
                    </div>
                  </div>
                  <div className="sec-gate-result" aria-hidden="true">↓ Verified authority</div>
                </div>

                {/* Capability split */}
                <div className={`sec-cap-split${showCapSplit ? ' sec-cap-split--entered' : ''}${activeId === 'capability' ? ' sec-cap-split--active' : ''}`} aria-hidden="true">
                  <div className="sec-cap-split-line">
                    <span className="sec-region-num">03</span>
                    <span className="sec-cap-split-dash">── capability boundary ──</span>
                  </div>
                </div>

                {/* Evaluation area */}
                <div className={`sec-eval-area${showCapSplit ? ' sec-eval-area--entered' : ''}`}>
                  <div className="sec-eval-row" aria-hidden="true">
                    <span className="sec-eval-chip">Evaluation capability</span>
                  </div>
                  <div className="sec-eval-row" aria-hidden="true">
                    <span className="sec-eval-chip sec-eval-chip--dim">Request context</span>
                    <span className="sec-eval-arrow">→</span>
                    <span className="sec-eval-chip sec-eval-chip--result">Authorization result</span>
                  </div>
                </div>
              </div>
              {/* end sec-auth-env */}

              {/* Execution boundary (below inner frame, within Institution A) */}
              <div className={`sec-exec-edge${showExecBoundary ? ' sec-exec-edge--entered' : ''}${activeId === 'execution' ? ' sec-exec-edge--active' : ''}`} aria-hidden="true">
                <span className="sec-region-num">05</span>
                <span className="sec-exec-arrow">↓</span>
                <span className="sec-exec-label">Execution edge</span>
              </div>

              {/* Machine access edge */}
              <div className={`sec-machine-edge${showMachineEdge ? ' sec-machine-edge--entered' : ''}${activeId === 'machine' ? ' sec-machine-edge--active' : ''}`} aria-hidden="true">
                <span className="sec-region-num">04</span>
                <span className="sec-machine-label">Machine access edge</span>
                <span className="sec-machine-tag">Controlled rollout</span>
              </div>
            </div>
            {/* end sec-enclosure-a */}

            {/* Institution B — separate enclosure, no connecting lines */}
            <div className={`sec-enclosure-b${showOuterB ? ' sec-enclosure-b--entered' : ''}${activeId === 'institution' ? ' sec-enclosure-b--active' : ''}`}>
              <div className="sec-enclosure-b-label" aria-hidden="true">Institution B</div>
              <div className="sec-enclosure-b-note" aria-hidden="true">Separate isolation</div>
            </div>

          </div>
          {/* end sec-map */}

          {/* Existing system — outside FieldCore */}
          <div className={`sec-existing-system${showExecBoundary ? ' sec-existing-system--entered' : ''}`} aria-hidden="true">
            <span className="sec-existing-arrow">↓</span>
            <span className="sec-existing-label">Existing institutional system</span>
            <span className="sec-existing-note">Outside FieldCore</span>
          </div>

          {/* Boundary list */}
          <div className="sec-list" role="list">
            {BOUNDARIES.map((b, i) => (
              <div
                key={b.id}
                role="listitem"
                className={`sec-list-item${listVisible[i] ? ' sec-list-item--entered' : ''}${activeId === b.id ? ' sec-list-item--active' : ''}`}
              >
                <button
                  className="sec-list-btn"
                  aria-pressed={activeId === b.id}
                  aria-label={`${b.label} — toggle map emphasis`}
                  onClick={() => handleBoundaryInteraction(b.id)}
                  onKeyDown={(e) => handleBoundaryKeyDown(e, b.id)}
                >
                  <span className="sec-list-num" aria-hidden="true">{b.num}</span>
                  <span className="sec-list-label">{b.label}</span>
                </button>
                <p className="sec-list-statement">
                  {b.statement.split('\n').map((line, li) => (
                    <span key={li} className="sec-list-line">
                      {line}
                    </span>
                  ))}
                </p>
                {b.statusLabel && (
                  <span className="sec-status-tag">{b.statusLabel}</span>
                )}
              </div>
            ))}
          </div>
        </div>
        {/* end sec-body */}

        {/* Closing */}
        <div className={`sec-closing${showHeader ? ' sec-closing--entered' : ''}`}>
          <p className="sec-closing-line">Security boundaries should be explicit before the action happens.</p>
          <p className="sec-closing-line sec-closing-line--2">FieldCore keeps verification, evaluation, machine access, and execution as distinct parts of the authorization environment.</p>
        </div>
      </div>
    </section>
  );
}
