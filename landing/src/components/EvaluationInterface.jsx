'use client';
import { useEffect, useRef, useState } from 'react';

// MODE A — verified from fieldcore/src/routes/authorityExternal.js
// Caller sends: Actor, Action, Resource, Request context (delegate_party_id,
// action_key, principal_party_id, requested_at + optional amount/currency)
// FieldCore holds: Verified authority, Policy / conditions
// Decision evidence IS returned in the external response (reason_codes, rule_version, etc.)
// External API disabled by default; not generally available

const CALLER_ELEMENTS = [
  { id: 'actor',    label: 'Actor' },
  { id: 'action',   label: 'Action' },
  { id: 'resource', label: 'Resource' },
  { id: 'context',  label: 'Request context' },
];

const FC_HELD_ELEMENTS = [
  { id: 'authority', label: 'Verified authority' },
  { id: 'policy',    label: 'Policy / conditions' },
];

export default function EvaluationInterface() {
  const sectionRef = useRef(null);
  const timersRef  = useRef([]);
  const firedRef   = useRef(false);

  const [showHeader,   setShowHeader]   = useState(false);
  const [showAvail,    setShowAvail]    = useState(false);
  const [showLabel,    setShowLabel]    = useState(false);
  const [showContract, setShowContract] = useState(false);
  const [showMachine,  setShowMachine]  = useState(false);
  const [callerCount,  setCallerCount]  = useState(0);
  const [showFcZone,   setShowFcZone]   = useState(false);
  const [showResult,   setShowResult]   = useState(false);
  const [showExec,     setShowExec]     = useState(false);
  const [showClosing,  setShowClosing]  = useState(false);
  const [activeId,     setActiveId]     = useState(null);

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
          add(() => setShowHeader(true),    0);
          add(() => setShowAvail(true),      400);
          add(() => setShowLabel(true),      680);
          add(() => setShowContract(true),   880);
          add(() => setShowMachine(true),    1040);
          add(() => setCallerCount(1),       1180);
          add(() => setCallerCount(2),       1290);
          add(() => setCallerCount(3),       1400);
          add(() => setCallerCount(4),       1510);
          add(() => setShowFcZone(true),     1640);
          add(() => setShowResult(true),     1880);
          add(() => setShowExec(true),       2060);
          add(() => setShowClosing(true),    2240);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -60px 0px' }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  function hoverProps(id) {
    return {
      onMouseEnter: () => setActiveId(id),
      onMouseLeave: () => setActiveId(null),
      onFocus:      () => setActiveId(id),
      onBlur:       () => setActiveId(null),
    };
  }

  return (
    <section
      id="developers"
      className="di-section"
      ref={sectionRef}
      aria-labelledby="di-heading"
    >
      <div className="di-inner">

        {/* ── Header ── */}
        <div className={`di-header${showHeader ? ' di-header--on' : ''}`}>
          <p className="di-eyebrow">Developers</p>
          <h2 id="di-heading" className="di-h2">
            Bring authorization decisions into existing systems.<br />
            Keep execution where it already lives.
          </h2>
          <p className="di-support">
            FieldCore supports machine-to-machine authorization evaluation under controlled rollout.
            Existing systems can present the request context for an authorization question and
            consume the resulting decision without moving the underlying action into FieldCore.
          </p>
        </div>

        {/* ── Availability strip ── */}
        <div
          className={`di-avail${showAvail ? ' di-avail--on' : ''}`}
          role="status"
          aria-label="Access availability"
        >
          <span className="di-avail-label">External evaluation access</span>
          <span className="di-avail-divider" aria-hidden="true" />
          <span className="di-avail-tag">Controlled rollout</span>
          <span className="di-avail-sep" aria-hidden="true">·</span>
          <span className="di-avail-tag di-avail-tag--hi">Not generally available</span>
          <span className="di-avail-sep" aria-hidden="true">·</span>
          <span className="di-avail-tag">Machine credentials</span>
        </div>

        {/* ── Contract label ── */}
        <p
          className={`di-contract-label${showLabel ? ' di-contract-label--on' : ''}`}
          aria-label="Contract type: Conceptual evaluation contract"
        >
          Conceptual evaluation contract
        </p>

        {/* ── Contract surface ── */}
        <div
          className={`di-contract${showContract ? ' di-contract--on' : ''}`}
          role="region"
          aria-label="Evaluation contract"
        >

          {/* ── Calling side ── */}
          <div className="di-calling-side" aria-label="Calling system">

            {/* Region 1 — Machine access */}
            <div
              className={`di-card di-card-machine${showMachine ? ' di-card--on' : ''}${activeId === 'machine' ? ' di-card--active' : ''}`}
              tabIndex={showMachine ? 0 : -1}
              aria-label="Machine access region"
              {...hoverProps('machine')}
            >
              <p className="di-card-label">Machine access</p>
              <p className="di-card-stmt">
                External evaluation access is authenticated with machine credentials.
              </p>
              <ul className="di-tags" aria-label="Access characteristics">
                <li className="di-tag">Machine credential</li>
                <li className="di-tag">Controlled access</li>
              </ul>
            </div>

            {/* Region 2 — Evaluation context (caller-sent) */}
            <div
              className={`di-card di-card-caller${callerCount > 0 ? ' di-card--on' : ''}${activeId === 'caller' ? ' di-card--active' : ''}`}
              tabIndex={callerCount > 0 ? 0 : -1}
              aria-label="Evaluation context region — sent by calling system"
              {...hoverProps('caller')}
            >
              <p className="di-card-label">Evaluation context</p>
              <p className="di-card-sublabel">Sent by the calling system</p>
              <p className="di-card-stmt">
                The authorization question is evaluated against the context that governs the requested action.
              </p>
              <ul className="di-elements" aria-label="Caller-sent authorization elements">
                {CALLER_ELEMENTS.map((el, i) => (
                  <li
                    key={el.id}
                    className={`di-el${i < callerCount ? ' di-el--on' : ''}`}
                  >
                    {el.label}
                  </li>
                ))}
              </ul>
            </div>

          </div>{/* /di-calling-side */}

          {/* ── FieldCore boundary zone ── */}
          <div
            className={`di-fc-zone${showFcZone ? ' di-fc-zone--on' : ''}`}
            aria-label="FieldCore authorization boundary"
          >
            <div className="di-fc-banner" aria-hidden="true">
              <span className="di-fc-banner-name">FieldCore</span>
            </div>

            {/* Region 3 — Held in FieldCore */}
            <div
              className={`di-card di-card-held${showFcZone ? ' di-card--on' : ''}${activeId === 'held' ? ' di-card--active' : ''}`}
              tabIndex={showFcZone ? 0 : -1}
              aria-label="Authorization elements held in FieldCore"
              {...hoverProps('held')}
            >
              <p className="di-card-sublabel">Held in FieldCore</p>
              <ul className="di-elements" aria-label="FieldCore-held authorization elements">
                {FC_HELD_ELEMENTS.map((el) => (
                  <li key={el.id} className="di-el di-el--on">
                    {el.label}
                  </li>
                ))}
              </ul>
            </div>

            {/* Region 4a — Evaluation engine */}
            <div
              className={`di-card di-card-engine${showFcZone ? ' di-card--on' : ''}${activeId === 'engine' ? ' di-card--active' : ''}`}
              tabIndex={showFcZone ? 0 : -1}
              aria-label="FieldCore evaluation engine"
              {...hoverProps('engine')}
            >
              <p className="di-card-label">FieldCore evaluation</p>
              <p className="di-card-stmt">
                FieldCore applies deterministic authorization logic to the verified authority,
                policy, and request context that govern the decision.
              </p>
            </div>

            {/* Region 4b — Authorization result */}
            <div
              className={`di-card di-card-result${showResult ? ' di-card--on' : ''}${activeId === 'result' ? ' di-card--active' : ''}`}
              tabIndex={showResult ? 0 : -1}
              aria-label="Authorization result region"
              {...hoverProps('result')}
            >
              <p className="di-card-label">Authorization result</p>
              <p className="di-card-stmt">
                The calling system receives the authorization result produced by the evaluation.
              </p>
              <ul className="di-elements" aria-label="Authorization result fields">
                <li className="di-el di-el--on di-el-decision">Decision</li>
                <li className="di-el di-el--on">Decision evidence</li>
              </ul>
            </div>

          </div>{/* /di-fc-zone */}

          {/* ── Execution boundary ── */}
          <div
            className={`di-exec-side${showExec ? ' di-exec-side--on' : ''}`}
            aria-label="Execution boundary"
          >
            <div
              className={`di-card di-card-exec${showExec ? ' di-card--on' : ''}${activeId === 'exec' ? ' di-card--active' : ''}`}
              tabIndex={showExec ? 0 : -1}
              aria-label="Execution boundary region"
              {...hoverProps('exec')}
            >
              <p className="di-card-label">Execution boundary</p>
              <p className="di-card-stmt">
                FieldCore ends at the authorization decision. The institution's existing system
                remains responsible for executing the underlying action.
              </p>
              <div className="di-existing" aria-label="Existing system outside FieldCore">
                <span className="di-existing-name">Existing system</span>
                <span className="di-existing-note">Execution remains here</span>
              </div>
            </div>
          </div>

        </div>{/* /di-contract */}

        {/* ── Closing ── */}
        <div className={`di-closing${showClosing ? ' di-closing--on' : ''}`}>
          <div className="di-closing-rule" aria-hidden="true" />
          <p className="di-closing-lead">
            Machine access stops at the authorization boundary.
          </p>
          <p className="di-closing-sub">
            FieldCore returns the authorization decision. The institution's existing system
            remains responsible for the underlying action.
          </p>
        </div>

        {/* ── Availability line ── */}
        <p className={`di-avail-line${showClosing ? ' di-avail-line--on' : ''}`}>
          External evaluation access is under controlled rollout and is not generally available.
        </p>

      </div>{/* /di-inner */}
    </section>
  );
}
