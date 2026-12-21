'use client';
import { useState, useEffect, useRef, useCallback } from 'react';

// ── Industry data ─────────────────────────────────────────────────────────────
// Values for banking, healthcare, and legal/enterprise are taken directly from
// the Hero SCENARIOS data structure. Operations uses descriptive fallback values.

const INDUSTRIES = [
  {
    id: 'banking',
    num: '01',
    label: 'Banking & wealth',
    statement:
      'High-value financial actions often depend on authority that lives outside the transaction itself.',
    actor: 'Sarah Mitchell',
    action: 'Initiate wire transfer',
    resource: 'Morrison Family Trust',
    authority: 'Durable Power of Attorney',
    policy: 'Private Wealth Transfer Policy',
    decision: 'Review required',
    existingSystem: 'Bank or wealth platform',
  },
  {
    id: 'healthcare',
    num: '02',
    label: 'Healthcare',
    statement:
      'High-consequence actions can depend on who is authorized to act, what authority they hold, and what the institution permits in that context.',
    actor: 'David Sato',
    action: 'Surgical consent',
    resource: 'Eleanor Sato',
    authority: 'Healthcare Proxy Directive',
    policy: 'Healthcare Authority Policy',
    decision: 'Review required',
    existingSystem: 'Clinical or administrative system',
  },
  {
    id: 'legal',
    num: '03',
    label: 'Legal & corporate',
    statement:
      'Organizations often need to know whether a person has authority to take a consequential action on behalf of a company, client, account, or matter.',
    actor: 'Rachel Okonkwo',
    action: 'Execute procurement contract',
    resource: 'Meridian Capital Group',
    authority: 'Corporate Authorization Resolution',
    policy: 'Enterprise Procurement Policy',
    decision: 'Review required',
    existingSystem: 'Existing business system',
  },
  {
    id: 'operations',
    num: '04',
    label: 'Critical operations',
    statement:
      'Operational environments need clear boundaries around who may authorize or perform consequential actions, especially when responsibility is distributed across teams and systems.',
    actor: 'Operator or institutional user',
    action: 'Initiate a controlled operational action',
    resource: 'Protected asset, system, deployment, or operational resource',
    authority: 'Assigned institutional authority or verified delegation',
    policy: 'Operational policy, scope, and environment',
    decision: 'Authorization decision',
    existingSystem: 'Existing operational system',
  },
];

const INPUT_FIELDS = [
  { key: 'actor',     label: 'Actor' },
  { key: 'action',    label: 'Action' },
  { key: 'resource',  label: 'Resource' },
  { key: 'authority', label: 'Authority' },
  { key: 'policy',    label: 'Policy / conditions' },
];

// ── UseCases ──────────────────────────────────────────────────────────────────
export default function UseCases() {
  const [activeId, setActiveId]         = useState('banking');
  const [entered, setEntered]           = useState(false);
  const [evaluating, setEvaluating]     = useState(false);
  const [inputsVisible, setInputsVisible] = useState(false);
  const [displayedId, setDisplayedId]   = useState('banking');

  const sectionRef  = useRef(null);
  const timerRefs   = useRef([]);

  const clearTimers = useCallback(() => {
    timerRefs.current.forEach(t => clearTimeout(t));
    timerRefs.current = [];
  }, []);

  const addTimer = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timerRefs.current.push(id);
    return id;
  }, []);

  // Entry animation — fires once when section enters viewport
  useEffect(() => {
    if (entered) return;
    const el = sectionRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        setEntered(true);
        // 900ms: inputs appear
        addTimer(() => setInputsVisible(true), 900);
        // 1100ms: evaluating
        addTimer(() => setEvaluating(true), 1100);
        // 1400ms: settled
        addTimer(() => setEvaluating(false), 1400);
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );
    obs.observe(el);
    return () => { obs.disconnect(); clearTimers(); };
  }, [entered, addTimer, clearTimers]);

  // Industry switching
  const handleSelect = useCallback((id) => {
    if (id === activeId) return;
    clearTimers();
    setActiveId(id);
    setInputsVisible(false);

    addTimer(() => {
      setEvaluating(true);
    }, 150);

    addTimer(() => {
      setDisplayedId(id);
      setInputsVisible(true);
    }, 300);

    addTimer(() => {
      setEvaluating(false);
    }, 800);
  }, [activeId, clearTimers, addTimer]);

  // Keyboard nav on tablist
  const handleKeyDown = useCallback((e, idx) => {
    const ids = INDUSTRIES.map(i => i.id);
    let next = idx;
    if (e.key === 'ArrowDown') { e.preventDefault(); next = (idx + 1) % ids.length; }
    else if (e.key === 'ArrowUp') { e.preventDefault(); next = (idx - 1 + ids.length) % ids.length; }
    else if (e.key === 'Home') { e.preventDefault(); next = 0; }
    else if (e.key === 'End') { e.preventDefault(); next = ids.length - 1; }
    else return;
    handleSelect(ids[next]);
    // Move focus
    const tabEl = document.querySelector(`[data-uc-tab="${ids[next]}"]`);
    if (tabEl) tabEl.focus();
  }, [handleSelect]);

  const industry = INDUSTRIES.find(i => i.id === displayedId) || INDUSTRIES[0];
  const activeIndustry = INDUSTRIES.find(i => i.id === activeId) || INDUSTRIES[0];
  const isNeutral = industry.decision === 'Authorization decision';

  return (
    <section
      id="use-cases"
      className={`uc-section${entered ? ' uc-entered' : ''}`}
      ref={sectionRef}
      aria-labelledby="uc-heading"
    >
      <div className="uc-inner">

        {/* Header */}
        <div className="uc-header uc-reveal">
          <p className="uc-eyebrow">Use cases</p>
          <h2 id="uc-heading" className="uc-headline">
            Different institutions.<br />The same authorization question.
          </h2>
          <p className="uc-lead">
            The actors, resources, policies, and consequences change by industry. The authorization
            problem does not. FieldCore gives institutions a consistent way to evaluate whether a
            specific action is permitted under the authority and context that govern it.
          </p>
        </div>

        {/* Body: selector + frame */}
        <div className="uc-body uc-reveal-mid">

          {/* Left: Industry selector */}
          <div className="uc-selector-wrap">
            <div
              role="tablist"
              aria-label="Industry use cases"
              className="uc-tablist"
            >
              {INDUSTRIES.map((ind, idx) => (
                <button
                  key={ind.id}
                  role="tab"
                  data-uc-tab={ind.id}
                  aria-selected={activeId === ind.id}
                  aria-controls="uc-tabpanel"
                  id={`uc-tab-${ind.id}`}
                  tabIndex={activeId === ind.id ? 0 : -1}
                  className={`uc-tab${activeId === ind.id ? ' uc-tab-active' : ''}`}
                  onClick={() => handleSelect(ind.id)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                >
                  <span className="uc-tab-num">{ind.num}</span>
                  <span className="uc-tab-label">{ind.label}</span>
                </button>
              ))}
            </div>
            <p className="uc-statement">{activeIndustry.statement}</p>
          </div>

          {/* Right: Use-case frame */}
          <div
            id="uc-tabpanel"
            role="tabpanel"
            aria-labelledby={`uc-tab-${activeId}`}
            className="uc-frame uc-reveal-late"
          >
            {/* Frame header */}
            <div className="uc-frame-header">
              <span className="uc-frame-label">Illustrative scenarios</span>
              <span className="uc-frame-industry">{activeIndustry.label}</span>
            </div>

            {/* Five inputs — change per industry */}
            <div className={`uc-inputs${inputsVisible ? ' uc-inputs-visible' : ''}`}>
              <p className="uc-inputs-heading">Authorization request</p>
              <dl className="uc-inputs-grid">
                {INPUT_FIELDS.map((field) => (
                  <div key={field.key} className="uc-input-row">
                    <dt className="uc-input-label">{field.label}</dt>
                    <dd className="uc-input-value">{industry[field.key]}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* FieldCore authorization layer — structurally stable */}
            <div className="uc-fc-layer">
              <div className="uc-fc-header">
                <span className="uc-fc-brand">FieldCore</span>
                <div className="uc-fc-status">
                  {evaluating ? (
                    <span className="uc-fc-evaluating">
                      <span className="uc-eval-dot" aria-hidden="true" />
                      Evaluating
                    </span>
                  ) : (
                    <span className="uc-fc-settled">Authorization engine</span>
                  )}
                </div>
              </div>
              <div className="uc-fc-body">
                <div className="uc-fc-row">
                  <span className="uc-fc-k">Actor identity</span>
                  <span className="uc-fc-v">Verified</span>
                </div>
                <div className="uc-fc-row">
                  <span className="uc-fc-k">Authority instrument</span>
                  <span className="uc-fc-v">Located</span>
                </div>
                <div className="uc-fc-row">
                  <span className="uc-fc-k">Policy context</span>
                  <span className="uc-fc-v">Evaluated</span>
                </div>
              </div>
            </div>

            {/* Decision slot — structurally stable, text changes */}
            <div className="uc-decision">
              <div className={`uc-decision-badge${isNeutral ? ' uc-decision-neutral' : ' uc-decision-review'}`}>
                {isNeutral ? (
                  <span className="uc-decision-text uc-decision-placeholder">
                    {industry.decision}
                  </span>
                ) : (
                  <>
                    <span className="uc-decision-dot" aria-hidden="true" />
                    <span className="uc-decision-text">{industry.decision}</span>
                  </>
                )}
              </div>
            </div>

            {/* Evidence slot */}
            <div className="uc-evidence">
              <p className="uc-evidence-text">
                Authority, policy, request context, and reasoning preserved together.
              </p>
            </div>

            {/* Existing system slot */}
            <div className="uc-existing">
              <span className="uc-existing-label">Returns to</span>
              <span className="uc-existing-value">{industry.existingSystem}</span>
            </div>

          </div>
        </div>

        {/* Closing */}
        <div className="uc-closing uc-reveal-late">
          <p className="uc-closing-line">The context changes.</p>
          <p className="uc-closing-line uc-closing-mid">The authorization model stays consistent.</p>
          <p className="uc-closing-sub">
            FieldCore evaluates who may do what, against the authority and policy that govern the action.
          </p>
        </div>

      </div>
    </section>
  );
}
