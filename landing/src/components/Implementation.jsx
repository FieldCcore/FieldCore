'use client';
import { useState, useEffect, useRef, useCallback } from 'react';

// ── Stage definitions ──────────────────────────────────────────────────────────
const STAGES = [
  {
    id: 'boundary',
    num: '01',
    label: 'Define the boundary',
    statement:
      'Choose the specific action and resource where an authorization decision is required.',
    regions: ['boundary'],
  },
  {
    id: 'authority',
    num: '02',
    label: 'Map authority',
    statement:
      'Identify the evidence and institutional context that establish whether the actor may perform that action.',
    regions: ['boundary', 'authority'],
  },
  {
    id: 'responsibility',
    num: '03',
    label: 'Assign responsibility',
    statement:
      'Define which institution-authorized users may verify authority and which users or systems may request authorization evaluations.',
    regions: ['boundary', 'authority', 'responsibility'],
  },
  {
    id: 'request',
    num: '04',
    label: 'Define the request and result',
    statement:
      'Specify the context required for evaluation and what the existing system needs from the authorization result.',
    regions: ['boundary', 'authority', 'responsibility', 'request'],
  },
  {
    id: 'validate',
    num: '05',
    label: 'Validate representative cases',
    statement:
      'Check representative authorization scenarios against verified authority and institutional policy before expanding the scope.',
    regions: ['boundary', 'authority', 'responsibility', 'request', 'validate'],
  },
  {
    id: 'expand',
    num: '06',
    label: 'Expand the scope',
    statement:
      'Once the authorization boundary is understood, additional actions, resources, authorities, and institutional contexts can be modeled deliberately.',
    regions: ['boundary', 'authority', 'responsibility', 'request', 'validate', 'expand'],
  },
];

// Region order (matches STAGES regions array — used to compute active/populated state)
const REGION_ORDER = ['boundary', 'authority', 'responsibility', 'request', 'validate', 'expand'];

// ── Blueprint values — from Hero.jsx SCENARIOS.banking ────────────────────────
const BLUEPRINT = {
  boundary: {
    actor: 'Sarah Mitchell',
    action: 'Initiate wire transfer',
    resource: 'Morrison Family Trust',
  },
  authority: {
    authoritySource: 'Durable Power of Attorney',
    evidence: 'POA §7.2',
    policy: 'Institutional policy and conditions',
  },
  responsibility: {
    verificationResponsibility: 'Authorized institutional reviewer',
    evaluationCapability: 'Authorized institutional user or system',
    institutionalScope: 'Assigned by the institution',
  },
  request: {
    requestContext: 'Actor, action, resource, and authority context',
    authorizationResult: 'Review required',
    decisionEvidence: 'Authority, policy, context, and reasoning preserved',
    existingSystem: 'Institutional system',
  },
  validate: {
    representativeCase: 'The defined boundary',
    expectedDecisionPath: 'Evaluated against verified authority and policy',
    reviewRequiredPath: 'Institutional review required',
    institutionalReview: 'Performed by the institution',
  },
  expand: {
    initialBoundary: 'The first modeled action and resource',
    additionalBoundaries: 'Further actions, resources, and authorities',
    controlledExpansion: 'Modeled deliberately',
  },
};

// ── Helper ─────────────────────────────────────────────────────────────────────
function regionStateFor(regionId, activeIdx) {
  const regionIdx = REGION_ORDER.indexOf(regionId);
  if (regionIdx < activeIdx) return 'populated';
  if (regionIdx === activeIdx) return 'active-populated';
  return 'placeholder';
}

// ── Blueprint region sub-components ───────────────────────────────────────────
function RegionBoundary({ state }) {
  const populated = state === 'populated' || state === 'active-populated';
  const isActive = state === 'active-populated';
  return (
    <div
      className={`imp-region${isActive ? ' imp-region--active' : ''}${populated ? ' imp-region--populated' : ' imp-region--placeholder'}`}
      data-region="boundary"
    >
      <div className="imp-region-title">Authorization boundary</div>
      <div className="imp-region-fields">
        <div className="imp-field">
          <span className="imp-field-label">Actor</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.boundary.actor : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Action</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.boundary.action : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Resource</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.boundary.resource : ''}</span>
        </div>
      </div>
    </div>
  );
}

function RegionAuthority({ state }) {
  const populated = state === 'populated' || state === 'active-populated';
  const isActive = state === 'active-populated';
  return (
    <div
      className={`imp-region${isActive ? ' imp-region--active' : ''}${populated ? ' imp-region--populated' : ' imp-region--placeholder'}`}
      data-region="authority"
    >
      <div className="imp-region-title">Authority context</div>
      <div className="imp-region-fields">
        <div className="imp-field">
          <span className="imp-field-label">Authority source</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.authority.authoritySource : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Evidence</span>
          <span className="imp-field-value imp-field-mono">{populated ? BLUEPRINT.authority.evidence : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Policy</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.authority.policy : ''}</span>
        </div>
      </div>
    </div>
  );
}

function RegionResponsibility({ state }) {
  const populated = state === 'populated' || state === 'active-populated';
  const isActive = state === 'active-populated';
  return (
    <div
      className={`imp-region${isActive ? ' imp-region--active' : ''}${populated ? ' imp-region--populated' : ' imp-region--placeholder'}`}
      data-region="responsibility"
    >
      <div className="imp-region-title">Institutional responsibility</div>
      <div className="imp-region-fields">
        <div className="imp-field">
          <span className="imp-field-label">Verification</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.responsibility.verificationResponsibility : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Evaluation capability</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.responsibility.evaluationCapability : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Scope</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.responsibility.institutionalScope : ''}</span>
        </div>
      </div>
    </div>
  );
}

function RegionRequest({ state }) {
  const populated = state === 'populated' || state === 'active-populated';
  const isActive = state === 'active-populated';
  return (
    <div
      className={`imp-region${isActive ? ' imp-region--active' : ''}${populated ? ' imp-region--populated' : ' imp-region--placeholder'}`}
      data-region="request"
    >
      <div className="imp-region-title">Request and result</div>
      <div className="imp-region-fields">
        <div className="imp-field">
          <span className="imp-field-label">Request context</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.request.requestContext : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Authorization result</span>
          <span className="imp-field-value imp-field-decision">{populated ? BLUEPRINT.request.authorizationResult : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Decision evidence</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.request.decisionEvidence : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Existing system</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.request.existingSystem : ''}</span>
        </div>
      </div>
    </div>
  );
}

function RegionValidate({ state }) {
  const populated = state === 'populated' || state === 'active-populated';
  const isActive = state === 'active-populated';
  return (
    <div
      className={`imp-region${isActive ? ' imp-region--active' : ''}${populated ? ' imp-region--populated' : ' imp-region--placeholder'}`}
      data-region="validate"
    >
      <div className="imp-region-title">Validation</div>
      <div className="imp-region-fields">
        <div className="imp-field">
          <span className="imp-field-label">Representative case</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.validate.representativeCase : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Expected decision path</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.validate.expectedDecisionPath : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Review-required path</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.validate.reviewRequiredPath : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Institutional review</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.validate.institutionalReview : ''}</span>
        </div>
      </div>
    </div>
  );
}

function RegionExpand({ state }) {
  const populated = state === 'populated' || state === 'active-populated';
  const isActive = state === 'active-populated';
  return (
    <div
      className={`imp-region${isActive ? ' imp-region--active' : ''}${populated ? ' imp-region--populated' : ' imp-region--placeholder'}`}
      data-region="expand"
    >
      <div className="imp-region-title">Scope expansion</div>
      <div className="imp-region-fields">
        <div className="imp-field">
          <span className="imp-field-label">Initial boundary</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.expand.initialBoundary : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Additional boundaries</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.expand.additionalBoundaries : ''}</span>
        </div>
        <div className="imp-field">
          <span className="imp-field-label">Controlled expansion</span>
          <span className="imp-field-value">{populated ? BLUEPRINT.expand.controlledExpansion : ''}</span>
        </div>
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────
export default function Implementation() {
  const [activeStage, setActiveStage] = useState(0);
  const [entered, setEntered] = useState(false);
  const sectionRef = useRef(null);
  const timerRefs = useRef([]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      timerRefs.current.forEach(clearTimeout);
    };
  }, []);

  // IO entry animation — fires once
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !entered) {
          setEntered(true);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [entered]);

  // Stage selection
  const handleSelect = useCallback((idx) => {
    if (idx === activeStage) return;
    setActiveStage(idx);
  }, [activeStage]);

  // Keyboard navigation on tablist
  function handleKeyDown(e, idx) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (idx + 1) % STAGES.length;
      handleSelect(next);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (idx - 1 + STAGES.length) % STAGES.length;
      handleSelect(prev);
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleSelect(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      handleSelect(STAGES.length - 1);
    }
  }

  const activeIdx = activeStage;
  const activeStageData = STAGES[activeIdx];

  function getRegionState(regionId) {
    return regionStateFor(regionId, activeIdx);
  }

  return (
    <section
      id="implementation"
      className={`imp-section${entered ? ' imp-section--entered' : ''}`}
      ref={sectionRef}
      aria-labelledby="imp-heading"
    >
      <div className="imp-inner">
        {/* ── Section header ── */}
        <div className={`imp-header${entered ? ' imp-header--entered' : ''}`}>
          <p className="imp-eyebrow">Implementation</p>
          <h2 id="imp-heading" className="imp-headline">
            Start with one authorization boundary.
            <br />
            Expand from there.
          </h2>
          <p className="imp-support">
            Enterprise implementation begins by defining the action, resource, authority, policy,
            and institutional responsibilities that govern a decision, then validating how that
            decision fits into the systems already in place.
          </p>
          <p className="imp-blueprint-hint">Illustrative implementation blueprint</p>
        </div>

        {/* ── Stage index + blueprint layout ── */}
        <div className="imp-layout">
          {/* LEFT: vertical stage index with numbered nodes */}
          <nav
            className={`imp-stage-index${entered ? ' imp-stage-index--entered' : ''}`}
            role="tablist"
            aria-label="Implementation stages"
          >
            <div className="imp-stage-rule" aria-hidden="true" />
            {STAGES.map((stage, idx) => {
              const isActive = idx === activeIdx;
              const isCompleted = idx < activeIdx;
              return (
                <button
                  key={stage.id}
                  id={`imp-tab-${stage.id}`}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="imp-blueprint"
                  className={`imp-stage-item imp-stagger-${idx}${isActive ? ' imp-stage-item--active' : ''}${isCompleted ? ' imp-stage-item--completed' : ''}`}
                  onClick={() => handleSelect(idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  tabIndex={isActive ? 0 : -1}
                  style={{ '--si': idx }}
                >
                  <span className="imp-stage-node" aria-hidden="true">
                    <span className="imp-stage-num">{stage.num}</span>
                  </span>
                  <span className="imp-stage-text">
                    <span className="imp-stage-label">{stage.label}</span>
                    {isActive && (
                      <span className="imp-stage-statement">{stage.statement}</span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* RIGHT: persistent blueprint shell */}
          <div
            id="imp-blueprint"
            role="tabpanel"
            aria-labelledby={`imp-tab-${activeStageData.id}`}
            className={`imp-blueprint${entered ? ' imp-blueprint--entered' : ''}`}
          >
            <div className="imp-bp-header">
              <span className="imp-bp-label">Illustrative implementation blueprint</span>
              <span className="imp-bp-stage-badge">Stage {activeStageData.num}</span>
            </div>

            <div className="imp-blueprint-regions">
              <RegionBoundary state={getRegionState('boundary')} />
              <RegionAuthority state={getRegionState('authority')} />
              <RegionResponsibility state={getRegionState('responsibility')} />
              <RegionRequest state={getRegionState('request')} />
              <RegionValidate state={getRegionState('validate')} />
              <RegionExpand state={getRegionState('expand')} />
            </div>
          </div>
        </div>

        {/* ── Closing ── */}
        <div className={`imp-closing${entered ? ' imp-closing--entered' : ''}`}>
          <p className="imp-closing-line">Start with a bounded authorization problem.</p>
          <p className="imp-closing-line">Expand only when the model is understood.</p>
          <p className="imp-closing-support">
            FieldCore is designed to fit around the institution&apos;s existing authority, policy,
            responsibility, and execution environment.
          </p>
        </div>
      </div>
    </section>
  );
}
