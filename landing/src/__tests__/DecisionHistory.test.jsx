import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// ─── Next.js mocks ─────────────────────────────────────────────────────────────
vi.mock('next/link', () => ({
  default: ({ href, children, className, ...rest }) => (
    <a href={href} className={className} {...rest}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/'),
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

// ─── matchMedia mock ───────────────────────────────────────────────────────────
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

// ─── IntersectionObserver mock ────────────────────────────────────────────────
beforeEach(() => {
  mockMatchMedia(false);
  window.IntersectionObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  }));
});

afterEach(() => {
  vi.clearAllMocks();
  vi.useRealTimers();
});

import DecisionHistory from '../components/DecisionHistory';

// ─── 1. Renders without crashing ─────────────────────────────────────────────
describe('DecisionHistory — renders', () => {
  it('renders without crashing', () => {
    expect(() => render(<DecisionHistory />)).not.toThrow();
  });
});

// ─── 2. All five lineage region labels render ─────────────────────────────────
describe('Five lineage region labels render', () => {
  it('renders "Request context"', () => {
    render(<DecisionHistory />);
    expect(screen.getByText('Request context')).toBeInTheDocument();
  });

  it('renders "Verified authority"', () => {
    render(<DecisionHistory />);
    expect(screen.getByText('Verified authority')).toBeInTheDocument();
  });

  it('renders "Policy / conditions"', () => {
    render(<DecisionHistory />);
    expect(screen.getByText('Policy / conditions')).toBeInTheDocument();
  });

  it('renders "Evidence references"', () => {
    render(<DecisionHistory />);
    expect(screen.getByText('Evidence references')).toBeInTheDocument();
  });

  it('renders "Decision basis"', () => {
    render(<DecisionHistory />);
    expect(screen.getByText('Decision basis')).toBeInTheDocument();
  });
});

// ─── 3. Completed decision equals exact existing decision from Hero.jsx ───────
describe('Decision value matches Hero.jsx', () => {
  it('renders exact decision "Review required"', () => {
    render(<DecisionHistory />);
    expect(screen.getAllByText('Review required').length).toBeGreaterThan(0);
  });
});

// ─── 4. Actor, resource, authority, evidence values from Hero.jsx render ──────
describe('Record field values from Hero.jsx render', () => {
  it('renders actor "Sarah Mitchell"', () => {
    render(<DecisionHistory />);
    expect(screen.getByText('Sarah Mitchell')).toBeInTheDocument();
  });

  it('renders resource "Morrison Family Trust"', () => {
    render(<DecisionHistory />);
    expect(screen.getByText('Morrison Family Trust')).toBeInTheDocument();
  });

  it('renders authority "Durable Power of Attorney"', () => {
    render(<DecisionHistory />);
    expect(screen.getAllByText('Durable Power of Attorney').length).toBeGreaterThan(0);
  });

  it('renders evidence "POA §7.2"', () => {
    render(<DecisionHistory />);
    expect(screen.getByText('POA §7.2')).toBeInTheDocument();
  });
});

// ─── 5. Historical-state line renders exactly ─────────────────────────────────
describe('Historical-state line', () => {
  it('renders "Historical decision evidence is preserved as recorded rather than rewritten."', () => {
    render(<DecisionHistory />);
    expect(
      screen.getByText(
        'Historical decision evidence is preserved as recorded rather than rewritten.'
      )
    ).toBeInTheDocument();
  });
});

// ─── 6. No timestamp fields render ───────────────────────────────────────────
describe('No timestamp fields', () => {
  const timestampLabels = ['created at', 'completed at', 'reviewed at', 'updated at'];

  timestampLabels.forEach(label => {
    it(`does not render timestamp label "${label}"`, () => {
      const { container } = render(<DecisionHistory />);
      expect(container.textContent.toLowerCase()).not.toContain(label.toLowerCase());
    });
  });
});

// ─── 7. No fabricated values ──────────────────────────────────────────────────
describe('No fabricated values', () => {
  it('uses real policy name from Hero.jsx, not an invented one', () => {
    render(<DecisionHistory />);
    // "Private Wealth Transfer Policy" must be present (it exists in Hero.jsx)
    expect(screen.getByText('Private Wealth Transfer Policy')).toBeInTheDocument();
  });

  it('uses real basis text from Hero.jsx, not invented text', () => {
    render(<DecisionHistory />);
    expect(
      screen.getByText(
        'Authority evidence is present, but the delegate role cannot be resolved deterministically under the current institutional policy.'
      )
    ).toBeInTheDocument();
  });
});

// ─── 8. "Decision lineage" label renders ─────────────────────────────────────
describe('"Decision lineage" label renders', () => {
  it('renders "Decision lineage"', () => {
    render(<DecisionHistory />);
    expect(screen.getByText('Decision lineage')).toBeInTheDocument();
  });
});

// ─── 9. Closing text renders ─────────────────────────────────────────────────
describe('Closing text renders', () => {
  it('renders "A completed decision should keep its context."', () => {
    render(<DecisionHistory />);
    expect(screen.getByText('A completed decision should keep its context.')).toBeInTheDocument();
  });
});

// ─── 10. MODE B: only one state renders — no "At decision time" or "Later" ────
describe('MODE B — no dual-state labels', () => {
  it('does not render "At decision time"', () => {
    const { container } = render(<DecisionHistory />);
    expect(container.textContent).not.toMatch(/At decision time/i);
  });

  it('does not render "Later"', () => {
    const { container } = render(<DecisionHistory />);
    // Check for the label "Later" as a standalone state label (not "later" in prose)
    expect(container.textContent).not.toMatch(/\bLater\b/);
  });
});

// ─── 11. MODE B: point-in-time line does NOT render ──────────────────────────
describe('MODE B — no point-in-time line', () => {
  it('does not render a point-in-time timeline element', () => {
    const { container } = render(<DecisionHistory />);
    // No element with a timeline/point-in-time role or class
    expect(container.querySelector('.dh-timeline')).toBeNull();
    expect(container.querySelector('[data-testid="point-in-time"]')).toBeNull();
  });
});

// ─── 12. MODE B: no MODE A labels ────────────────────────────────────────────
describe('MODE B — no MODE A labels', () => {
  it('does not render "Authority status changed"', () => {
    const { container } = render(<DecisionHistory />);
    expect(container.textContent).not.toMatch(/Authority status changed/i);
  });

  it('does not render "Recorded result unchanged"', () => {
    const { container } = render(<DecisionHistory />);
    expect(container.textContent).not.toMatch(/Recorded result unchanged/i);
  });

  it('does not render "New evaluation required for a current decision"', () => {
    const { container } = render(<DecisionHistory />);
    expect(container.textContent).not.toMatch(/New evaluation required for a current decision/i);
  });
});

// ─── 13. MODE B: prohibited lifecycle terms ───────────────────────────────────
describe('MODE B — no lifecycle terms', () => {
  const forbidden = [
    'revocation', 'revoked', 'expiration', 'expired',
    'supersession', 'superseded',
  ];

  forbidden.forEach(term => {
    it(`does not render "${term}"`, () => {
      const { container } = render(<DecisionHistory />);
      expect(container.textContent.toLowerCase()).not.toContain(term.toLowerCase());
    });
  });
});

// ─── 14. Part 7 prohibited terms do not render ───────────────────────────────
describe('Part 7 prohibited terms do not render', () => {
  const prohibited = [
    'immutable',
    'tamper-proof',
    'tamper-evident',
    'append-only',
    'blockchain',
    'cryptographically sealed',
    'permanent retention',
    'legally defensible',
    'court-ready',
    'audit-ready',
    'regulator-ready',
    'chain of custody',
    'forensic-grade',
  ];

  prohibited.forEach(term => {
    it(`does not render "${term}"`, () => {
      const { container } = render(<DecisionHistory />);
      expect(container.textContent.toLowerCase()).not.toContain(term.toLowerCase());
    });
  });
});

// ─── 15. No instruction text leaks ───────────────────────────────────────────
describe('No instruction text leaks', () => {
  const forbidden = [
    'Do NOT',
    'NOT ESTABLISHED',
    'UNVERIFIED',
    'MODE A',
    'MODE B',
    'source-of-truth',
    'testable list',
  ];

  forbidden.forEach(text => {
    it(`does not render "${text}"`, () => {
      const { container } = render(<DecisionHistory />);
      expect(container.textContent).not.toMatch(new RegExp(text, 'i'));
    });
  });
});

// ─── 16. Reduced-motion: all five region labels and record visible ─────────────
describe('Reduced motion — all five region labels and record visible', () => {
  beforeEach(() => {
    mockMatchMedia(true);
  });

  it('all five region labels are present in the DOM', () => {
    render(<DecisionHistory />);
    expect(screen.getByText('Request context')).toBeInTheDocument();
    expect(screen.getByText('Verified authority')).toBeInTheDocument();
    expect(screen.getByText('Policy / conditions')).toBeInTheDocument();
    expect(screen.getByText('Evidence references')).toBeInTheDocument();
    expect(screen.getByText('Decision basis')).toBeInTheDocument();
  });

  it('completed evaluation region is present in the DOM', () => {
    render(<DecisionHistory />);
    expect(screen.getByRole('region', { name: 'Completed authorization evaluation' })).toBeInTheDocument();
  });
});

// ─── 17. Record shell stays stable when emphasis changes ──────────────────────
describe('Record shell stability under emphasis changes', () => {
  it('record contains the same number of field rows regardless of active region', () => {
    const { container } = render(<DecisionHistory />);
    const fields = container.querySelectorAll('.dh-field');
    // 10 field rows defined in FIELD_ROWS
    expect(fields).toHaveLength(10);
  });
});
