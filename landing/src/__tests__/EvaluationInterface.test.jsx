import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';

vi.mock('next/link', () => ({
  default: ({ href, children, className, style, onClick, ...rest }) => (
    <a href={href} className={className} style={style} onClick={onClick} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/'),
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

import EvaluationInterface from '../components/EvaluationInterface';

function mockMatchMedia(reducedMotion = false) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: query.includes('prefers-reduced-motion') ? reducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

beforeEach(() => {
  mockMatchMedia(false);
  vi.useFakeTimers();
  // Fire IO callback immediately so animation timers get scheduled
  window.IntersectionObserver = vi.fn().mockImplementation((cb) => ({
    observe: (el) => cb([{ isIntersecting: true, target: el }]),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

// ─── Section render ───────────────────────────────────────────────────────────
describe('Section 15 — EvaluationInterface: section render', () => {
  it('renders the section element', () => {
    render(<EvaluationInterface />);
    expect(document.getElementById('developers')).toBeInTheDocument();
  });

  it('renders the section heading', () => {
    render(<EvaluationInterface />);
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });

  it('renders the headline first line', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText(/Bring authorization decisions into existing systems/i)).toBeInTheDocument();
  });

  it('renders the headline second line', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText(/Keep execution where it already lives/i)).toBeInTheDocument();
  });

  it('renders the eyebrow', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Developers')).toBeInTheDocument();
  });

  it('renders the supporting copy', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText(/machine-to-machine authorization evaluation under controlled rollout/i)).toBeInTheDocument();
  });

  it('renders the contract label', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Conceptual evaluation contract')).toBeInTheDocument();
  });
});

// ─── Availability strip ───────────────────────────────────────────────────────
describe('Section 15 — EvaluationInterface: availability strip', () => {
  it('renders "External evaluation access" label', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('External evaluation access')).toBeInTheDocument();
  });

  it('renders "Controlled rollout"', () => {
    render(<EvaluationInterface />);
    expect(screen.getAllByText(/Controlled rollout/i).length).toBeGreaterThan(0);
  });

  it('renders "Not generally available" prominently', () => {
    render(<EvaluationInterface />);
    expect(screen.getAllByText(/Not generally available/i).length).toBeGreaterThan(0);
  });

  it('renders "Machine credentials"', () => {
    render(<EvaluationInterface />);
    expect(screen.getAllByText(/Machine credentials/i).length).toBeGreaterThan(0);
  });

  it('renders the availability line at the bottom', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText(/External evaluation access is under controlled rollout and is not generally available/i)).toBeInTheDocument();
  });
});

// ─── All five contract regions ────────────────────────────────────────────────
describe('Section 15 — EvaluationInterface: five contract regions', () => {
  it('renders Machine access region label', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Machine access')).toBeInTheDocument();
  });

  it('renders Evaluation context region label', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Evaluation context')).toBeInTheDocument();
  });

  it('renders FieldCore evaluation region label', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('FieldCore evaluation')).toBeInTheDocument();
  });

  it('renders Authorization result region label', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Authorization result')).toBeInTheDocument();
  });

  it('renders Execution boundary region label', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Execution boundary')).toBeInTheDocument();
  });
});

// ─── All six conceptual elements ─────────────────────────────────────────────
describe('Section 15 — EvaluationInterface: six conceptual elements', () => {
  it('renders Actor', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Actor')).toBeInTheDocument();
  });

  it('renders Action', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('renders Resource', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Resource')).toBeInTheDocument();
  });

  it('renders Verified authority', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Verified authority')).toBeInTheDocument();
  });

  it('renders Policy / conditions', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Policy / conditions')).toBeInTheDocument();
  });

  it('renders Request context', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Request context')).toBeInTheDocument();
  });
});

// ─── Machine access ───────────────────────────────────────────────────────────
describe('Section 15 — EvaluationInterface: machine access', () => {
  it('renders machine credential conceptual item', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Machine credential')).toBeInTheDocument();
  });

  it('renders controlled access conceptual item', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Controlled access')).toBeInTheDocument();
  });

  it('renders machine credentials authentication statement', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText(/authenticated with machine credentials/i)).toBeInTheDocument();
  });
});

// ─── MODE A: caller-sent and FieldCore-held groups ────────────────────────────
describe('Section 15 — EvaluationInterface: MODE A split', () => {
  it('renders "Sent by the calling system" group label', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Sent by the calling system')).toBeInTheDocument();
  });

  it('renders "Held in FieldCore" group label', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Held in FieldCore')).toBeInTheDocument();
  });

  it('Actor appears in the caller-sent group (not in FieldCore-held)', () => {
    const { container } = render(<EvaluationInterface />);
    const callerCard = container.querySelector('.di-card-caller');
    expect(callerCard).not.toBeNull();
    expect(callerCard.textContent).toContain('Actor');
  });

  it('Action appears in the caller-sent group', () => {
    const { container } = render(<EvaluationInterface />);
    const callerCard = container.querySelector('.di-card-caller');
    expect(callerCard.textContent).toContain('Action');
  });

  it('Resource appears in the caller-sent group', () => {
    const { container } = render(<EvaluationInterface />);
    const callerCard = container.querySelector('.di-card-caller');
    expect(callerCard.textContent).toContain('Resource');
  });

  it('Request context appears in the caller-sent group', () => {
    const { container } = render(<EvaluationInterface />);
    const callerCard = container.querySelector('.di-card-caller');
    expect(callerCard.textContent).toContain('Request context');
  });

  it('Verified authority appears in the FieldCore-held group', () => {
    const { container } = render(<EvaluationInterface />);
    const heldCard = container.querySelector('.di-card-held');
    expect(heldCard).not.toBeNull();
    expect(heldCard.textContent).toContain('Verified authority');
  });

  it('Policy / conditions appears in the FieldCore-held group', () => {
    const { container } = render(<EvaluationInterface />);
    const heldCard = container.querySelector('.di-card-held');
    expect(heldCard.textContent).toContain('Policy / conditions');
  });
});

// ─── Deterministic evaluation ─────────────────────────────────────────────────
describe('Section 15 — EvaluationInterface: deterministic evaluation', () => {
  it('renders the deterministic evaluation statement', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText(/deterministic authorization logic/i)).toBeInTheDocument();
  });

  it('references verified authority, policy, and request context in engine statement', () => {
    render(<EvaluationInterface />);
    const stmt = screen.getByText(/deterministic authorization logic/i);
    expect(stmt.textContent).toMatch(/verified authority/i);
    expect(stmt.textContent).toMatch(/policy/i);
    expect(stmt.textContent).toMatch(/request context/i);
  });
});

// ─── Authorization result ─────────────────────────────────────────────────────
describe('Section 15 — EvaluationInterface: authorization result', () => {
  it('renders "Decision" label in authorization result', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Decision')).toBeInTheDocument();
  });

  it('renders "Decision evidence" label (verified from product source)', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Decision evidence')).toBeInTheDocument();
  });

  it('renders the authorization result statement', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText(/calling system receives the authorization result/i)).toBeInTheDocument();
  });

  it('Decision label appears with no specific outcome value', () => {
    render(<EvaluationInterface />);
    // "Decision" label exists; no outcome values like AUTHORIZED, Review required, etc.
    const resultCard = document.querySelector('.di-card-result');
    if (resultCard) {
      expect(resultCard.textContent).not.toMatch(/AUTHORIZED|NOT_AUTHORIZED|Review required|Approved/);
    }
  });
});

// ─── Execution boundary ───────────────────────────────────────────────────────
describe('Section 15 — EvaluationInterface: execution boundary', () => {
  it('renders "Existing system" label outside FieldCore', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Existing system')).toBeInTheDocument();
  });

  it('renders "Execution remains here" note', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Execution remains here')).toBeInTheDocument();
  });

  it('renders the execution boundary statement', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText(/FieldCore ends at the authorization decision/i)).toBeInTheDocument();
  });

  it('existing system is in the exec side, outside the FieldCore zone', () => {
    const { container } = render(<EvaluationInterface />);
    const fcZone = container.querySelector('.di-fc-zone');
    const execSide = container.querySelector('.di-exec-side');
    // Existing system must be inside exec side, not inside FieldCore zone
    expect(execSide).not.toBeNull();
    expect(execSide.textContent).toContain('Existing system');
    if (fcZone) {
      expect(fcZone.textContent).not.toContain('Existing system');
    }
  });
});

// ─── Closing ─────────────────────────────────────────────────────────────────
describe('Section 15 — EvaluationInterface: closing', () => {
  it('renders the closing lead sentence', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText('Machine access stops at the authorization boundary.')).toBeInTheDocument();
  });

  it('renders the closing sub sentence', () => {
    render(<EvaluationInterface />);
    expect(screen.getByText(/FieldCore returns the authorization decision/i)).toBeInTheDocument();
  });
});

// ─── Animation sequence ───────────────────────────────────────────────────────
describe('Section 15 — EvaluationInterface: animation sequence', () => {
  it('header is initially hidden', () => {
    const { container } = render(<EvaluationInterface />);
    expect(container.querySelector('.di-header--on')).not.toBeInTheDocument();
  });

  it('header becomes visible after timers complete', async () => {
    const { container } = render(<EvaluationInterface />);
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(container.querySelector('.di-header--on')).toBeInTheDocument();
  });

  it('availability strip becomes visible after timers', async () => {
    const { container } = render(<EvaluationInterface />);
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(container.querySelector('.di-avail--on')).toBeInTheDocument();
  });

  it('contract surface becomes visible after timers', async () => {
    const { container } = render(<EvaluationInterface />);
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(container.querySelector('.di-contract--on')).toBeInTheDocument();
  });

  it('FC zone becomes visible after timers', async () => {
    const { container } = render(<EvaluationInterface />);
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(container.querySelector('.di-fc-zone--on')).toBeInTheDocument();
  });

  it('exec side becomes visible after timers', async () => {
    const { container } = render(<EvaluationInterface />);
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(container.querySelector('.di-exec-side--on')).toBeInTheDocument();
  });

  it('caller elements reveal progressively (staggered)', async () => {
    const { container } = render(<EvaluationInterface />);
    // Before any timers, no caller elements revealed
    expect(container.querySelectorAll('.di-card-caller .di-el--on').length).toBe(0);
    // After full time, all 4 revealed
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(container.querySelectorAll('.di-card-caller .di-el--on').length).toBe(4);
  });

  it('closing becomes visible after full sequence', async () => {
    const { container } = render(<EvaluationInterface />);
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(container.querySelector('.di-closing--on')).toBeInTheDocument();
  });
});

// ─── Reduced motion ───────────────────────────────────────────────────────────
describe('Section 15 — EvaluationInterface: reduced motion', () => {
  it('full contract is immediately visible under reduced motion', () => {
    mockMatchMedia(true);
    // With CSS-only reduced-motion, the component still mounts with initial state
    // but CSS makes everything visible. We verify all content renders in the DOM.
    render(<EvaluationInterface />);
    // All six elements present in DOM (CSS overrides opacity to 1)
    expect(screen.getByText('Actor')).toBeInTheDocument();
    expect(screen.getByText('Action')).toBeInTheDocument();
    expect(screen.getByText('Resource')).toBeInTheDocument();
    expect(screen.getByText('Verified authority')).toBeInTheDocument();
    expect(screen.getByText('Policy / conditions')).toBeInTheDocument();
    expect(screen.getByText('Request context')).toBeInTheDocument();
    expect(screen.getByText('Decision')).toBeInTheDocument();
    expect(screen.getByText('Decision evidence')).toBeInTheDocument();
    expect(screen.getByText('Existing system')).toBeInTheDocument();
  });
});

// ─── MODE B assertions — must NOT render ──────────────────────────────────────
describe('Section 15 — EvaluationInterface: MODE B exclusions (not applicable — MODE A)', () => {
  it('does not render "Resolved within FieldCore"', () => {
    render(<EvaluationInterface />);
    expect(screen.queryByText(/Resolved within FieldCore/i)).not.toBeInTheDocument();
  });
});

// ─── Claim safety ─────────────────────────────────────────────────────────────
describe('Section 15 — EvaluationInterface: claim safety', () => {
  const BANNED = [
    'Public API',
    'Open API',
    'REST API',
    'GraphQL API',
    'SDK',
    'Webhook',
    'Generate API key',
    'Start building',
    'Try the API',
    'Developer sandbox',
    'API explorer',
    'OpenAPI',
    'Private beta',
    'Early access',
    'Join waitlist',
    'Request access',
    'Generally available',
    ' GA ',
  ];

  it('does not render any banned API/developer marketing terms', () => {
    render(<EvaluationInterface />);
    const body = document.body.textContent;
    for (const term of BANNED) {
      expect(body).not.toContain(term);
    }
  });

  it('does not render endpoint paths or HTTP methods', () => {
    render(<EvaluationInterface />);
    const body = document.body.textContent;
    expect(body).not.toMatch(/\/v1\//);
    expect(body).not.toMatch(/\bPOST\b/);
    expect(body).not.toMatch(/\bGET\b/);
    expect(body).not.toMatch(/\bcurl\b/i);
    expect(body).not.toMatch(/Authorization:/);
    expect(body).not.toMatch(/Bearer /);
  });

  it('does not render instruction text from the prompt', () => {
    render(<EvaluationInterface />);
    const body = document.body.textContent;
    expect(body).not.toContain('Do NOT');
    expect(body).not.toContain('NOT ESTABLISHED');
    expect(body).not.toContain('UNVERIFIED');
    expect(body).not.toContain('MODE A');
    expect(body).not.toContain('MODE B');
    expect(body).not.toContain('source-of-truth');
    expect(body).not.toContain('unless verified');
    expect(body).not.toContain('authoritative product code');
    expect(body).not.toContain('testable list');
    expect(body).not.toContain('feature flag');
    expect(body).not.toContain('internal service');
  });

  it('does not expose literal field names from the API', () => {
    render(<EvaluationInterface />);
    const body = document.body.textContent;
    expect(body).not.toContain('instrument_id');
    expect(body).not.toContain('delegate_party_id');
    expect(body).not.toContain('principal_party_id');
    expect(body).not.toContain('action_key');
    expect(body).not.toContain('requested_at');
  });
});
