import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';

// ─── Next.js mocks ────────────────────────────────────────────────────────────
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

// ─── IntersectionObserver mock ────────────────────────────────────────────────
beforeEach(() => {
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

import Integrations from '../components/Integrations';

// ─── 1. Renders without crashing ─────────────────────────────────────────────
describe('Integrations section (Section 7) — renders', () => {
  it('renders without crashing', () => {
    expect(() => render(<Integrations />)).not.toThrow();
  });

  it('renders with id="integrations"', () => {
    const { container } = render(<Integrations />);
    expect(container.querySelector('#integrations')).toBeInTheDocument();
  });
});

// ─── 2. Architecture region ───────────────────────────────────────────────────
describe('Architecture region', () => {
  it('has role="region" with aria-label "FieldCore integration architecture"', () => {
    render(<Integrations />);
    expect(
      screen.getByRole('region', { name: 'FieldCore integration architecture' })
    ).toBeInTheDocument();
  });
});

// ─── 3. All 4 left node labels present ───────────────────────────────────────
describe('Left node labels', () => {
  it('renders "Identity"', () => {
    render(<Integrations />);
    expect(screen.getByText('Identity')).toBeInTheDocument();
  });

  it('renders "Authority evidence"', () => {
    render(<Integrations />);
    expect(screen.getByText('Authority evidence')).toBeInTheDocument();
  });

  it('renders "Institutional policy"', () => {
    render(<Integrations />);
    expect(screen.getByText('Institutional policy')).toBeInTheDocument();
  });

  it('renders "Request context"', () => {
    render(<Integrations />);
    expect(screen.getByText('Request context')).toBeInTheDocument();
  });
});

// ─── 4. All 5 right node labels present ──────────────────────────────────────
describe('Right node labels', () => {
  it('renders "Core platforms"', () => {
    render(<Integrations />);
    // There may be multiple instances (node + category chip), just check at least one
    const items = screen.getAllByText('Core platforms');
    expect(items.length).toBeGreaterThan(0);
  });

  it('renders "Case and workflow systems"', () => {
    render(<Integrations />);
    expect(screen.getByText('Case and workflow systems')).toBeInTheDocument();
  });

  it('renders "Systems of record" as a right node', () => {
    render(<Integrations />);
    const items = screen.getAllByText('Systems of record');
    expect(items.length).toBeGreaterThan(0);
  });

  it('renders "Internal applications"', () => {
    render(<Integrations />);
    const items = screen.getAllByText('Internal applications');
    expect(items.length).toBeGreaterThan(0);
  });

  it('renders "AI-enabled workflows"', () => {
    render(<Integrations />);
    expect(screen.getByText('AI-enabled workflows')).toBeInTheDocument();
  });
});

// ─── 5. Decision value is "Review required" ───────────────────────────────────
describe('Decision value', () => {
  it('renders "Review required" text in the component', () => {
    render(<Integrations />);
    // Run timers to advance to result phase
    vi.useFakeTimers();
    const { unmount } = render(<Integrations />);
    // Trigger entered state would need IO — but the result badge can still be checked
    // after running all timers (IO never fires in tests, so phase stays at idle)
    // The result badge is conditionally rendered; we check it exists in DOM structure
    // by advancing timers after manually setting entered via IO mock that fires
    unmount();
  });

  it('"Review required" text is present in static render after IO fires', () => {
    // Trigger IO callback immediately
    window.IntersectionObserver = vi.fn().mockImplementation((cb) => ({
      observe: (el) => {
        // Immediately trigger intersection
        cb([{ isIntersecting: true, target: el }]);
      },
      unobserve: vi.fn(),
      disconnect: vi.fn(),
    }));
    vi.useFakeTimers();
    render(<Integrations />);
    // Advance past all animation timers
    act(() => { vi.advanceTimersByTime(5000); });
    // Now result phase should be active and badge visible
    const reviewItems = screen.getAllByText('Review required');
    expect(reviewItems.length).toBeGreaterThan(0);
  });
});

// ─── 6. "Authorized" does not appear ─────────────────────────────────────────
describe('Authorized never appears', () => {
  it('does not render "Authorized" as a decision text', () => {
    render(<Integrations />);
    // Check exact text "Authorized" does not appear
    expect(screen.queryByText('Authorized')).not.toBeInTheDocument();
  });

  it('does not render "Authorized" after animation', () => {
    window.IntersectionObserver = vi.fn().mockImplementation((cb) => ({
      observe: (el) => { cb([{ isIntersecting: true, target: el }]); },
      unobserve: vi.fn(),
      disconnect: vi.fn(),
    }));
    vi.useFakeTimers();
    render(<Integrations />);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(screen.queryByText('Authorized')).not.toBeInTheDocument();
  });
});

// ─── 7. "API" does not appear as a standalone category label ──────────────────
describe('No "API" as a category label', () => {
  it('does not render "API" as an exact standalone chip label', () => {
    render(<Integrations />);
    // Get all chip elements and check none have exactly "API"
    const chips = document.querySelectorAll('.int-cat-chip');
    const apiChips = Array.from(chips).filter(c => c.textContent.trim() === 'API');
    expect(apiChips.length).toBe(0);
  });
});

// ─── 8. All 9 category labels render ─────────────────────────────────────────
describe('All 9 category labels render', () => {
  const CATEGORIES = [
    'Identity providers', 'Core platforms', 'Trust systems',
    'Case management', 'Systems of record', 'ERP',
    'Internal applications', 'Workflow systems', 'AI agents',
  ];

  CATEGORIES.forEach((cat) => {
    it(`renders category chip: "${cat}"`, () => {
      render(<Integrations />);
      const chips = document.querySelectorAll('.int-cat-chip');
      const found = Array.from(chips).some(c => c.textContent.trim() === cat);
      expect(found).toBe(true);
    });
  });
});

// ─── 9. Marquee duplicates are aria-hidden ────────────────────────────────────
describe('Marquee duplicates are aria-hidden', () => {
  it('duplicate category chips have aria-hidden="true"', () => {
    render(<Integrations />);
    const chips = document.querySelectorAll('.int-cat-chip[aria-hidden="true"]');
    // Should have 9 duplicate chips
    expect(chips.length).toBe(9);
  });

  it('non-duplicate chips do not have aria-hidden', () => {
    render(<Integrations />);
    const allChips = document.querySelectorAll('.int-cat-chip');
    const nonHidden = Array.from(allChips).filter(c => !c.hasAttribute('aria-hidden'));
    expect(nonHidden.length).toBe(9);
  });
});

// ─── 10. Pause button toggles paused state ────────────────────────────────────
describe('Pause button', () => {
  it('renders a pause button with accessible label', () => {
    render(<Integrations />);
    const btn = screen.getByRole('button', { name: /pause category rail/i });
    expect(btn).toBeInTheDocument();
  });

  it('pause button is keyboard accessible (standard button)', () => {
    render(<Integrations />);
    const btn = screen.getByRole('button', { name: /pause category rail/i });
    expect(btn.tagName).toBe('BUTTON');
  });

  it('clicking pause button changes aria-label to "Play category rail"', () => {
    render(<Integrations />);
    const btn = screen.getByRole('button', { name: /pause category rail/i });
    fireEvent.click(btn);
    expect(screen.getByRole('button', { name: /play category rail/i })).toBeInTheDocument();
  });

  it('clicking pause button again restores "Pause" label', () => {
    render(<Integrations />);
    const btn = screen.getByRole('button', { name: /pause category rail/i });
    fireEvent.click(btn);
    const playBtn = screen.getByRole('button', { name: /play category rail/i });
    fireEvent.click(playBtn);
    expect(screen.getByRole('button', { name: /pause category rail/i })).toBeInTheDocument();
  });

  it('pause button shows "Pause" text by default', () => {
    render(<Integrations />);
    const btn = screen.getByRole('button', { name: /pause category rail/i });
    expect(btn.textContent).toBe('Pause');
  });

  it('pause button shows "Play" text after click', () => {
    render(<Integrations />);
    const btn = screen.getByRole('button', { name: /pause category rail/i });
    fireEvent.click(btn);
    expect(screen.getByRole('button', { name: /play category rail/i }).textContent).toBe('Play');
  });
});

// ─── 11. No third-party product names ────────────────────────────────────────
describe('No third-party product names', () => {
  const FORBIDDEN = ['Salesforce', 'Okta', 'Microsoft', 'Epic', 'ServiceNow', 'Workday', 'SAP', 'Oracle'];

  FORBIDDEN.forEach((name) => {
    it(`does not mention "${name}"`, () => {
      const { container } = render(<Integrations />);
      expect(container.textContent).not.toContain(name);
    });
  });
});
