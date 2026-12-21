'use client';
import { useEffect, useRef, useState, useCallback } from 'react';

// ── Role definitions ──────────────────────────────────────────────────────────
const ROLES = [
  {
    id: 'reviewer',
    label: 'Authority reviewer',
    format: 'A',
    inScope: [
      'Review candidate authority against source evidence',
      'Accept, edit, or reject AI-extracted candidates',
      'Verify or reject an Authority Instrument through assigned review',
    ],
    notInScope: [
      'Running authorization evaluations, unless separately granted that capability',
      'Executing the underlying business action',
    ],
  },
  {
    id: 'operator',
    label: 'System operator',
    format: 'A',
    inScope: [
      'Request authorization evaluations within an assigned scope',
    ],
    notInScope: [
      'Verifying authority, unless separately granted that capability',
      'Modifying verified authority',
    ],
    institutional: [
      "Acting on the returned decision in the institution's existing systems",
    ],
  },
  {
    id: 'policy',
    label: 'Policy administrator',
    format: 'B',
    responsibleFor: [
      'The institutional rules and policy under which authorization decisions operate',
      'Maintaining policy outside or alongside FieldCore where applicable',
    ],
    inFieldCore: 'Policy is part of the authorization context FieldCore evaluates.',
  },
  {
    id: 'manager',
    label: 'Operations manager',
    format: 'B',
    responsibleFor: [
      'Operational ownership of authorization-related work within the institution',
      'Coordinating the people responsible for review and downstream action',
    ],
    inFieldCore: 'Review work is assigned, and reviewers claim cases.',
  },
  {
    id: 'decision',
    label: 'Decision reviewer',
    format: 'B',
    responsibleFor: [
      'Examining authorization results and supporting evidence',
      'Understanding the recorded basis for a result',
      "Following the institution's own procedure when additional human review is required",
    ],
    inFieldCore: 'Completed evaluations and their evidence are preserved.',
  },
];

// ── Inline SVG icons ──────────────────────────────────────────────────────────
function CheckIcon() {
  return (
    <svg
      className="rol-icon rol-icon-check"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DashIcon() {
  return (
    <svg
      className="rol-icon rol-icon-dash"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <line x1="4" y1="8" x2="12" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// ── Format A panel ────────────────────────────────────────────────────────────
function PanelA({ role, panelVisible, scopeItemsVisible, notScopeItemsVisible }) {
  return (
    <div className="rol-panel-a">
      <h3 className="rol-panel-heading">{role.label}</h3>
      <section className="rol-scope-in">
        <h4 className="rol-scope-heading">In scope</h4>
        <ul className="rol-scope-list">
          {role.inScope.map((item, i) => (
            <li
              key={item}
              className={`rol-scope-item rol-scope-in-item${scopeItemsVisible[i] ? ' rol-scope-item--visible' : ''}`}
              style={{ '--sii': i }}
            >
              <CheckIcon />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="rol-scope-out">
        <h4 className="rol-scope-heading">Not in scope</h4>
        <ul className="rol-scope-list">
          {role.notInScope.map((item, i) => (
            <li
              key={item}
              className={`rol-scope-item rol-scope-out-item${notScopeItemsVisible[i] ? ' rol-scope-item--visible' : ''}`}
              style={{ '--sii': i }}
            >
              <DashIcon />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
      {role.institutional && (
        <section className="rol-institutional">
          <h4 className="rol-scope-heading">Institutional responsibility</h4>
          <ul className="rol-scope-list">
            {role.institutional.map((item) => (
              <li key={item} className="rol-scope-item rol-inst-item rol-scope-item--visible">
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// ── Format B panel ────────────────────────────────────────────────────────────
function PanelB({ role }) {
  return (
    <div className="rol-panel-b">
      <div className="rol-illustrative-badge">Illustrative institutional responsibility</div>
      <h3 className="rol-panel-heading">{role.label}</h3>
      <section className="rol-responsible">
        <h4 className="rol-scope-heading">Responsible for</h4>
        <ul className="rol-scope-list">
          {role.responsibleFor.map((item) => (
            <li key={item} className="rol-scope-item rol-scope-item--visible rol-resp-item">
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="rol-in-fieldcore">
        <span className="rol-in-fc-label">In FieldCore</span>
        <p className="rol-in-fc-text">{role.inFieldCore}</p>
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────
export default function Roles() {
  const sectionRef = useRef(null);
  const timersRef = useRef([]);
  const [entered, setEntered] = useState(false);
  const [activeId, setActiveId] = useState('reviewer');

  // Panel animation state
  const [panelVisible, setPanelVisible] = useState(false);
  const [scopeItemsVisible, setScopeItemsVisible] = useState([false, false, false]);
  const [notScopeItemsVisible, setNotScopeItemsVisible] = useState([false, false, false]);

  // Rail stagger visibility
  const [railVisible, setRailVisible] = useState([false, false, false, false, false]);
  const [centerVisible, setCenterVisible] = useState(false);
  const [connectorLeftDrawn, setConnectorLeftDrawn] = useState(false);
  const [connectorRightDrawn, setConnectorRightDrawn] = useState(false);
  const [boundaryVisible, setBoundaryVisible] = useState(false);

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

  // ── Entry animation sequence ──────────────────────────────────────────────
  useEffect(() => {
    if (!entered) return;

    function addTimer(fn, delay) {
      const t = setTimeout(fn, delay);
      timersRef.current.push(t);
      return t;
    }

    // 400ms: stagger rail items in (80ms apart)
    addTimer(() => {
      ROLES.forEach((_, i) => {
        addTimer(() => {
          setRailVisible(prev => {
            const next = [...prev];
            next[i] = true;
            return next;
          });
        }, i * 80);
      });
    }, 400);

    // 700ms: FieldCore center block enters
    addTimer(() => setCenterVisible(true), 700);

    // 900ms: default role activates (panel visible)
    addTimer(() => setPanelVisible(true), 900);

    // 1000ms: left connector draws
    addTimer(() => setConnectorLeftDrawn(true), 1000);

    // 1050ms: right connector draws (for Format A)
    addTimer(() => setConnectorRightDrawn(true), 1050);

    // 1100ms: in-scope items stagger in (70ms apart)
    const activeRole = ROLES.find(r => r.id === 'reviewer');
    if (activeRole && activeRole.inScope) {
      activeRole.inScope.forEach((_, i) => {
        addTimer(() => {
          setScopeItemsVisible(prev => {
            const next = [...prev];
            next[i] = true;
            return next;
          });
        }, 1100 + i * 70);
      });
    }

    // 1400ms: not-in-scope items settle
    if (activeRole && activeRole.notInScope) {
      activeRole.notInScope.forEach((_, i) => {
        addTimer(() => {
          setNotScopeItemsVisible(prev => {
            const next = [...prev];
            next[i] = true;
            return next;
          });
        }, 1400 + i * 70);
      });
    }

    // 1600ms: boundary line appears
    addTimer(() => setBoundaryVisible(true), 1600);

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [entered]);

  // ── Role selection handler ────────────────────────────────────────────────
  const handleSelect = useCallback((id) => {
    if (id === activeId) return;
    setActiveId(id);
    setPanelVisible(false);
    setScopeItemsVisible([false, false, false]);
    setNotScopeItemsVisible([false, false, false]);
    setConnectorLeftDrawn(false);
    setConnectorRightDrawn(false);

    const nextRole = ROLES.find(r => r.id === id);
    setTimeout(() => {
      setConnectorLeftDrawn(true);
      setPanelVisible(true);
    }, 80);

    if (nextRole && nextRole.format === 'A') {
      setTimeout(() => setConnectorRightDrawn(true), 160);
      if (nextRole.inScope) {
        nextRole.inScope.forEach((_, i) => {
          setTimeout(() => {
            setScopeItemsVisible(prev => {
              const next = [...prev];
              next[i] = true;
              return next;
            });
          }, 220 + i * 70);
        });
      }
      if (nextRole.notInScope) {
        nextRole.notInScope.forEach((_, i) => {
          setTimeout(() => {
            setNotScopeItemsVisible(prev => {
              const next = [...prev];
              next[i] = true;
              return next;
            });
          }, 450 + i * 70);
        });
      }
    }
  }, [activeId]);

  // ── Keyboard navigation ───────────────────────────────────────────────────
  function handleKeyDown(e, idx) {
    const len = ROLES.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = ROLES[(idx + 1) % len];
      handleSelect(next.id);
      document.getElementById(`rol-tab-${next.id}`)?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = ROLES[(idx - 1 + len) % len];
      handleSelect(prev.id);
      document.getElementById(`rol-tab-${prev.id}`)?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleSelect(ROLES[0].id);
      document.getElementById(`rol-tab-${ROLES[0].id}`)?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = ROLES[len - 1];
      handleSelect(last.id);
      document.getElementById(`rol-tab-${last.id}`)?.focus();
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, []);

  const activeRole = ROLES.find(r => r.id === activeId);
  const isFormatA = activeRole?.format === 'A';

  return (
    <section
      id="roles"
      className={`rol-section${entered ? ' rol-entered' : ''}`}
      ref={sectionRef}
      aria-labelledby="rol-heading"
    >
      <div className="rol-inner">

        {/* ── Section header ── */}
        <div className="rol-header rol-reveal">
          <p className="rol-eyebrow">Responsibility</p>
          <h2 id="rol-heading" className="rol-headline">
            Authority stays with the institution.
          </h2>
          <p className="rol-secondary">FieldCore makes responsibility explicit.</p>
          <p className="rol-lead">
            FieldCore gives institutions a controlled way to assign authorization
            capabilities, keep verification with authorized human reviewers, and make
            responsibility around authorization explicit without transferring institutional
            authority to FieldCore.
          </p>
        </div>

        {/* ── Map label ── */}
        <p className="rol-map-label rol-reveal-mid">
          Example responsibility model. Institutions assign these responsibilities to their own people.
        </p>

        {/* ── Responsibility map ── */}
        <div
          className="rol-map"
          role="region"
          aria-label="Example institutional responsibility model"
        >

          {/* LEFT: Role rail */}
          <div
            className="rol-rail"
            role="tablist"
            aria-label="Institutional roles"
            aria-orientation="vertical"
          >
            {ROLES.map((role, idx) => {
              const isActive = role.id === activeId;
              return (
                <button
                  key={role.id}
                  id={`rol-tab-${role.id}`}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="rol-panel"
                  className={`rol-tab${isActive ? ' rol-tab--active' : ''}${railVisible[idx] ? ' rol-tab--visible' : ''}`}
                  style={{ '--rti': idx }}
                  onClick={() => handleSelect(role.id)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  tabIndex={isActive ? 0 : -1}
                >
                  <span className="rol-tab-label">{role.label}</span>
                  {role.format === 'B' && (
                    <span className="rol-tab-format-b" aria-hidden="true">
                      Institutional
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* SVG connector: rail → center */}
          <div className="rol-connector rol-connector-left" aria-hidden="true">
            <svg
              className="rol-svg-connector"
              viewBox="0 0 60 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line
                x1="0" y1="50" x2="60" y2="50"
                className={`rol-connector-line${connectorLeftDrawn ? ' rol-connector-line--drawn' : ''}`}
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* CENTER: FieldCore control layer */}
          <div className={`rol-center${centerVisible ? ' rol-center--visible' : ''}`}>
            <div className="rol-center-header">
              <span className="rol-center-name">FieldCore</span>
              <span className="rol-center-dot" aria-hidden="true" />
            </div>
            <div className="rol-center-rows">
              <div className="rol-center-row">
                <span className="rol-center-k">Institution</span>
                <span className="rol-center-v">Verified</span>
              </div>
              <div className="rol-center-row">
                <span className="rol-center-k">Role</span>
                <span className="rol-center-v">Capability-scoped</span>
              </div>
              <div className="rol-center-row">
                <span className="rol-center-k">Capability</span>
                <span className="rol-center-v">Assigned</span>
              </div>
              <div className="rol-center-row">
                <span className="rol-center-k">Scope</span>
                <span className="rol-center-v">Enforced</span>
              </div>
            </div>
            <div className="rol-center-footer">
              Authorization layer
            </div>
          </div>

          {/* SVG connector: center → panel (Format A only) */}
          <div
            className={`rol-connector rol-connector-right${isFormatA ? ' rol-connector-right--active' : ''}`}
            aria-hidden="true"
          >
            <svg
              className="rol-svg-connector"
              viewBox="0 0 60 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line
                x1="0" y1="50" x2="60" y2="50"
                className={`rol-connector-line${(isFormatA && connectorRightDrawn) ? ' rol-connector-line--drawn' : ''}`}
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* RIGHT: Tab panel */}
          <div
            id="rol-panel"
            role="tabpanel"
            aria-labelledby={`rol-tab-${activeId}`}
            className={`rol-panel-wrap${panelVisible ? ' rol-panel-wrap--visible' : ''}`}
          >
            {isFormatA ? (
              <PanelA
                role={activeRole}
                panelVisible={panelVisible}
                scopeItemsVisible={scopeItemsVisible}
                notScopeItemsVisible={notScopeItemsVisible}
              />
            ) : (
              <PanelB role={activeRole} />
            )}
          </div>

        </div>{/* end rol-map */}

        {/* ── Architectural statement ── */}
        <div className="rol-arch-statement rol-reveal-late">
          <p className="rol-arch-line">FieldCore enforces institutional responsibility.</p>
          <p className="rol-arch-line">It does not replace it.</p>
          <p className="rol-arch-body">
            The people authorized by the institution remain responsible for verification,
            review, policy, and execution decisions within their assigned scope.
          </p>
        </div>

        {/* ── Boundary line ── */}
        <div className={`rol-boundary${boundaryVisible ? ' rol-boundary--visible' : ''}`}>
          <p className="rol-boundary-primary">
            Verify authority ≠ Administer policy ≠ Review decisions ≠ Execute action
          </p>
          <p className="rol-boundary-sub">
            FieldCore's capability model allows institutions to distinguish authorization
            responsibilities rather than assuming every user has the same access.
          </p>
        </div>

        {/* ── Scale note ── */}
        <div className="rol-scale-note rol-reveal-late">
          <p className="rol-scale-line">
            <strong>Small institution:</strong> one authorized person may hold several responsibilities.
          </p>
          <p className="rol-scale-line">
            <strong>Large enterprise:</strong> responsibilities can be distributed across specialized teams.
          </p>
        </div>

        {/* ── Closing bridge ── */}
        <div className="rol-bridge rol-reveal-late">
          <p className="rol-bridge-line">The authorization model stays consistent.</p>
          <p className="rol-bridge-line">The responsibility around it changes by institution.</p>
          <p className="rol-bridge-body">
            Banking, healthcare, enterprise, and other regulated environments can apply the same
            authorization layer to different actions, authorities, and policies.
          </p>
        </div>

        {/* ── Footnote ── */}
        <p className="rol-footnote">
          Recorded decision evidence is preserved regardless of role. Completed decision
          history is not rewritten.
        </p>

      </div>
    </section>
  );
}
