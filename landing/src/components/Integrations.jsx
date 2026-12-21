'use client';
import { useEffect, useRef, useState } from 'react';

const LEFT_NODES = ['Identity', 'Authority evidence', 'Institutional policy', 'Request context'];

const FC_ROWS = ['Verified authority', 'Policy evaluation', 'Authorization decision', 'Decision evidence'];

const RIGHT_NODES = ['Core platforms', 'Case and workflow systems', 'Systems of record', 'Internal applications', 'AI-enabled workflows'];

const CATEGORIES = [
  'Identity providers', 'Core platforms', 'Trust systems',
  'Case management', 'Systems of record', 'ERP',
  'Internal applications', 'Workflow systems', 'AI agents',
];

const PHASES = ['idle', 'copy', 'left', 'connectors-in', 'fc-active', 'evaluating', 'result', 'connectors-out', 'right', 'done'];

export default function Integrations() {
  const sectionRef = useRef(null);
  const timersRef = useRef([]);
  const [entered, setEntered] = useState(false);
  const [phase, setPhase] = useState('idle');
  const [paused, setPaused] = useState(false);

  // Left node visibility: each node gets its own flag
  const [leftVisible, setLeftVisible] = useState([false, false, false, false]);
  const [rightVisible, setRightVisible] = useState([false, false, false, false, false]);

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

  // ── Animation sequence ────────────────────────────────────────────────────
  useEffect(() => {
    if (!entered) return;

    function addTimer(fn, delay) {
      const t = setTimeout(fn, delay);
      timersRef.current.push(t);
      return t;
    }

    // idle → copy
    addTimer(() => setPhase('copy'), 0);

    // copy → left (400ms): stagger left nodes in at 80ms each
    addTimer(() => {
      setPhase('left');
      LEFT_NODES.forEach((_, i) => {
        addTimer(() => {
          setLeftVisible(prev => {
            const next = [...prev];
            next[i] = true;
            return next;
          });
        }, i * 80);
      });
    }, 400);

    // left → connectors-in (400ms after 'left')
    addTimer(() => setPhase('connectors-in'), 800);

    // connectors-in → fc-active (450ms after connectors-in)
    addTimer(() => setPhase('fc-active'), 1250);

    // fc-active → evaluating (300ms)
    addTimer(() => setPhase('evaluating'), 1550);

    // evaluating → result (800ms)
    addTimer(() => setPhase('result'), 2350);

    // result → connectors-out (300ms)
    addTimer(() => setPhase('connectors-out'), 2650);

    // connectors-out → right (400ms): stagger right nodes
    addTimer(() => {
      setPhase('right');
      RIGHT_NODES.forEach((_, i) => {
        addTimer(() => {
          setRightVisible(prev => {
            const next = [...prev];
            next[i] = true;
            return next;
          });
        }, i * 80);
      });
    }, 3050);

    // right → done (500ms)
    addTimer(() => setPhase('done'), 3550);

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [entered]);

  const isPhaseAtLeast = (p) => PHASES.indexOf(phase) >= PHASES.indexOf(p);

  // Determine connector draw state
  const leftConnectorsDrawn = isPhaseAtLeast('connectors-in');
  const rightConnectorDrawn = isPhaseAtLeast('connectors-out');
  const fcActive = isPhaseAtLeast('fc-active');
  const fcEvaluating = isPhaseAtLeast('evaluating');
  const fcResult = isPhaseAtLeast('result');

  return (
    <section
      id="integrations"
      className={`int-section int-phase-${phase}${entered ? ' int-entered' : ''}`}
      ref={sectionRef}
      aria-labelledby="int-heading"
    >
      <div className="int-inner">

        {/* ── Header ── */}
        <div className={`int-header${isPhaseAtLeast('copy') ? ' int-header--visible' : ''}`}>
          <p className="int-eyebrow">Integrations</p>
          <h2 id="int-heading" className="int-headline">
            Keep your systems.<br />Add authorization.
          </h2>
          <p className="int-lead">
            FieldCore sits between identity, institutional context, and the systems that execute work,
            giving existing applications an authorization decision without forcing institutions to
            replace the tools they already rely on.
          </p>
        </div>

        {/* ── Architecture visualization ── */}
        <div
          className="int-canvas"
          role="region"
          aria-label="FieldCore integration architecture"
        >
          {/* LEFT NODES */}
          <div className="int-left-col">
            {LEFT_NODES.map((label, i) => (
              <div
                key={label}
                className={`int-node int-lnode${leftVisible[i] ? ' int-node--visible' : ''}`}
                style={{ '--ni': i }}
              >
                <span className="int-node-label">{label}</span>
              </div>
            ))}
          </div>

          {/* LEFT CONNECTORS SVG */}
          <div className="int-left-connectors" aria-hidden="true">
            <svg
              className="int-svg-left"
              viewBox="0 0 100 200"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {LEFT_NODES.map((_, i) => {
                // Each node is at y = (i+0.5) / 4 * 200
                const y = ((i + 0.5) / 4) * 200;
                return (
                  <line
                    key={i}
                    x1="0" y1={y} x2="100" y2="100"
                    className={`int-connector-line int-lconnector${leftConnectorsDrawn ? ' int-connector-line--drawn' : ''}`}
                    style={{ '--ci': i }}
                  />
                );
              })}
            </svg>
          </div>

          {/* CENTER — FieldCore block */}
          <div className={`int-fc-block${fcActive ? ' int-fc--active' : ''}${fcResult ? ' int-fc--result' : ''}`}>
            <div className="int-fc-header">
              <span className="int-fc-name">FieldCore</span>
              <span className={`int-fc-status${fcEvaluating ? ' int-fc-status--eval' : ''}`} aria-hidden="true">
                <span className="int-fc-dot" />
                {fcEvaluating && !fcResult ? 'Evaluating' : 'Authorization'}
              </span>
            </div>
            <div className="int-fc-rows">
              {FC_ROWS.map((row, i) => (
                <div
                  key={row}
                  className={`int-fc-row${fcActive ? ' int-fc-row--active' : ''}`}
                  style={{ '--fri': i }}
                >
                  <span className="int-fc-row-label">{row}</span>
                </div>
              ))}
            </div>
            {fcEvaluating && !fcResult && (
              <div className="int-fc-evaluating" aria-live="polite">
                <span className="int-eval-dot" aria-hidden="true" />
                <span>Evaluating…</span>
              </div>
            )}
            {fcResult && (
              <div className={`int-result-badge${fcResult ? ' int-result--visible' : ''}`} aria-live="polite">
                Review required
              </div>
            )}
          </div>

          {/* RIGHT CONNECTOR SVG */}
          <div className="int-right-connector" aria-hidden="true">
            <svg
              className="int-svg-right"
              viewBox="0 0 100 200"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {RIGHT_NODES.map((_, i) => {
                const y = ((i + 0.5) / 5) * 200;
                return (
                  <line
                    key={i}
                    x1="0" y1="100" x2="100" y2={y}
                    className={`int-connector-line int-rconnector${rightConnectorDrawn ? ' int-connector-line--drawn' : ''}`}
                    style={{ '--ci': i }}
                  />
                );
              })}
            </svg>
          </div>

          {/* RIGHT NODES */}
          <div className="int-right-col">
            {RIGHT_NODES.map((label, i) => (
              <div
                key={label}
                className={`int-node int-rnode${rightVisible[i] ? ' int-rnode--visible' : ''}`}
                style={{ '--ni': i }}
              >
                <span className="int-node-label">{label}</span>
              </div>
            ))}
          </div>
        </div>{/* end int-canvas */}

        {/* ── Architectural statement ── */}
        <div className={`int-statement${isPhaseAtLeast('done') ? ' int-statement--visible' : ''}`}>
          <p className="int-statement-line">Identity stays where identity lives.</p>
          <p className="int-statement-line">Execution stays where execution happens.</p>
          <p className="int-statement-line">FieldCore governs the authorization decision between them.</p>
        </div>

        {/* ── Callout ── */}
        <div className="int-callout">
          <p className="int-callout-line">No rip and replace.</p>
          <p className="int-callout-body">
            FieldCore is designed to add an authorization layer around existing institutional
            systems rather than becoming another system of record.
          </p>
        </div>

        {/* ── System-category marquee rail ── */}
        <div className="int-rail-section">
          <p className="int-rail-label">Built to sit with the systems you already use</p>
          <div className="int-rail-wrap">
            <div
              className={`int-marquee-track${paused ? ' int-marquee-track--paused' : ''}`}
              aria-label="System categories"
            >
              {CATEGORIES.map((cat) => (
                <span key={cat} className="int-cat-chip">{cat}</span>
              ))}
              {CATEGORIES.map((cat) => (
                <span key={`dup-${cat}`} className="int-cat-chip" aria-hidden="true">{cat}</span>
              ))}
            </div>
          </div>
          <button
            className="int-rail-btn"
            onClick={() => setPaused(p => !p)}
            aria-label={paused ? 'Play category rail' : 'Pause category rail'}
            type="button"
          >
            {paused ? 'Play' : 'Pause'}
          </button>
        </div>

        {/* ── Closing bridge text ── */}
        <div className="int-bridge">
          <p className="int-bridge-line">
            The authorization layer is only as useful as the responsibilities behind it.
          </p>
          <p className="int-bridge-line">
            FieldCore keeps institutional authority with the people and roles responsible for it.
          </p>
        </div>

      </div>
    </section>
  );
}
