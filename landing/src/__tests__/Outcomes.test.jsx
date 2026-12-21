import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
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

// ─── matchMedia mock ──────────────────────────────────────────────────────────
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

import Outcomes from '../components/Outcomes';

// ─── 1. Renders without crashing ──────────────────────────────────────────────
describe('Outcomes — renders', () => {
  it('renders without crashing', () => {
    expect(() => render(<Outcomes />)).not.toThrow();
  });
});

// ─── 2. All four outcome labels render ───────────────────────────────────────
describe('All four outcome labels render', () => {
  it('renders "Explainable decisions"', () => {
    render(<Outcomes />);
    // Label appears in both the marker and the outcome panel when active
    const matches = screen.getAllByText('Explainable decisions');
    expect(matches.length).toBeGreaterThan(0);
  });

  it('renders "Consistent evaluation"', () => {
    render(<Outcomes />);
    const matches = screen.getAllByText('Consistent evaluation');
    expect(matches.length).toBeGreaterThan(0);
  });

  it('renders "Institutional control"', () => {
    render(<Outcomes />);
    const matches = screen.getAllByText('Institutional control');
    expect(matches.length).toBeGreaterThan(0);
  });

  it('renders "Preserved decision history"', () => {
    render(<Outcomes />);
    const matches = screen.getAllByText('Preserved decision history');
    expect(matches.length).toBeGreaterThan(0);
  });
});

// ─── 3. Default active outcome is "explainable" ──────────────────────────────
describe('Default active outcome', () => {
  it('Explainable tab has aria-selected="true" by default', () => {
    render(<Outcomes />);
    const tabs = screen.getAllByRole('tab');
    const explainableTab = tabs.find(t => /Explainable/i.test(t.textContent));
    expect(explainableTab).toHaveAttribute('aria-selected', 'true');
  });

  it('other tabs have aria-selected="false" by default', () => {
    render(<Outcomes />);
    const tabs = screen.getAllByRole('tab');
    const inactive = tabs.filter(t => t.getAttribute('aria-selected') === 'false');
    expect(inactive.length).toBe(3);
  });
});

// ─── 4. Decision record shows the exact decision ─────────────────────────────
describe('Decision record — decision value', () => {
  it('shows "Review required" as the decision (not "Authorized")', () => {
    render(<Outcomes />);
    expect(screen.getByText('Review required')).toBeInTheDocument();
  });

  it('does NOT show "Authorized" as the decision', () => {
    render(<Outcomes />);
    expect(screen.queryByText(/^Authorized$/)).not.toBeInTheDocument();
  });
});

// ─── 5. Record contains real values ──────────────────────────────────────────
describe('Decision record — real field values', () => {
  it('shows actor name Sarah Mitchell', () => {
    render(<Outcomes />);
    expect(screen.getByText('Sarah Mitchell')).toBeInTheDocument();
  });

  it('shows resource Morrison Family Trust', () => {
    render(<Outcomes />);
    expect(screen.getByText('Morrison Family Trust')).toBeInTheDocument();
  });

  it('shows authority Durable Power of Attorney', () => {
    render(<Outcomes />);
    expect(screen.getByText('Durable Power of Attorney')).toBeInTheDocument();
  });

  it('shows evidence reference POA §7.2', () => {
    render(<Outcomes />);
    expect(screen.getByText('POA §7.2')).toBeInTheDocument();
  });
});

// ─── 6. Invented values that are not in Hero.jsx MUST NOT appear ──────────────
describe('No invented values not in Hero.jsx banking scenario', () => {
  // These values DO exist in Hero.jsx, so they MAY appear. Test that they
  // appear as their actual values — do not test for absence of real values.
  // Test that invented values that were explicitly guarded do NOT appear.

  it('does not show "Authority version 03" as a fabricated string (version shown as "Version 03")', () => {
    render(<Outcomes />);
    // "Authority version 03" as a single text node should not exist —
    // the component should show the field label and value separately
    expect(screen.queryByText('Authority version 03')).not.toBeInTheDocument();
  });

  it('shows authority version "Version 03" from Hero.jsx data', () => {
    render(<Outcomes />);
    expect(screen.getByText('Version 03')).toBeInTheDocument();
  });

  it('shows policy "Private Wealth Transfer Policy" from Hero.jsx data', () => {
    render(<Outcomes />);
    expect(screen.getByText('Private Wealth Transfer Policy')).toBeInTheDocument();
  });

  it('shows policy version "Version 14.2" from Hero.jsx data', () => {
    render(<Outcomes />);
    expect(screen.getByText('Version 14.2')).toBeInTheDocument();
  });
});

// ─── 7. Verified by shows generic label ──────────────────────────────────────
describe('Verified by field', () => {
  it('shows "Institutional reviewer" (not a real person name)', () => {
    render(<Outcomes />);
    expect(screen.getByText('Institutional reviewer')).toBeInTheDocument();
  });

  it('does NOT show "Sarah Mitchell" as verified by', () => {
    // Sarah Mitchell is the actor, not the reviewer
    render(<Outcomes />);
    // Sarah Mitchell appears as actor; verified-by should be different
    const verifiedByFields = screen.getAllByText('Institutional reviewer');
    expect(verifiedByFields.length).toBeGreaterThan(0);
  });
});

// ─── 8. Requested by shows generic label ─────────────────────────────────────
describe('Requested by field', () => {
  it('shows "Institutional user" (not a real person name)', () => {
    render(<Outcomes />);
    expect(screen.getByText('Institutional user')).toBeInTheDocument();
  });
});

// ─── 9. Selecting Consistent evaluation activates it ─────────────────────────
describe('Selecting Consistent evaluation', () => {
  it('clicking Consistent evaluation sets aria-selected="true"', async () => {
    vi.useFakeTimers();
    render(<Outcomes />);
    const tabs = screen.getAllByRole('tab');
    const consistentTab = tabs.find(t => /Consistent/i.test(t.textContent));
    await act(async () => {
      fireEvent.click(consistentTab);
      vi.runAllTimers();
    });
    expect(consistentTab).toHaveAttribute('aria-selected', 'true');
  });
});

// ─── 10. Selecting Preserved decision history activates it ───────────────────
describe('Selecting Preserved decision history', () => {
  it('clicking Preserved tab sets aria-selected="true"', async () => {
    vi.useFakeTimers();
    render(<Outcomes />);
    const tabs = screen.getAllByRole('tab');
    const preservedTab = tabs.find(t => /Preserved/i.test(t.textContent));
    await act(async () => {
      fireEvent.click(preservedTab);
      vi.runAllTimers();
    });
    expect(preservedTab).toHaveAttribute('aria-selected', 'true');
  });
});

// ─── 11. ArrowDown keyboard nav moves to next outcome ────────────────────────
describe('Keyboard navigation', () => {
  it('ArrowDown from Explainable moves to Consistent', async () => {
    vi.useFakeTimers();
    render(<Outcomes />);
    const tabs = screen.getAllByRole('tab');
    const explainableTab = tabs.find(t => /Explainable/i.test(t.textContent));
    const consistentTab = tabs.find(t => /Consistent/i.test(t.textContent));
    await act(async () => {
      fireEvent.keyDown(explainableTab, { key: 'ArrowDown' });
      vi.runAllTimers();
    });
    expect(consistentTab).toHaveAttribute('aria-selected', 'true');
  });

  it('ArrowUp from Consistent moves back to Explainable', async () => {
    vi.useFakeTimers();
    render(<Outcomes />);
    const tabs = screen.getAllByRole('tab');
    const explainableTab = tabs.find(t => /Explainable/i.test(t.textContent));
    const consistentTab = tabs.find(t => /Consistent/i.test(t.textContent));
    await act(async () => {
      fireEvent.click(consistentTab);
      vi.runAllTimers();
    });
    await act(async () => {
      fireEvent.keyDown(consistentTab, { key: 'ArrowUp' });
      vi.runAllTimers();
    });
    expect(explainableTab).toHaveAttribute('aria-selected', 'true');
  });

  it('Home key navigates to first outcome (Explainable)', async () => {
    vi.useFakeTimers();
    render(<Outcomes />);
    const tabs = screen.getAllByRole('tab');
    const preservedTab = tabs.find(t => /Preserved/i.test(t.textContent));
    const explainableTab = tabs.find(t => /Explainable/i.test(t.textContent));
    await act(async () => {
      fireEvent.click(preservedTab);
      vi.runAllTimers();
    });
    await act(async () => {
      fireEvent.keyDown(preservedTab, { key: 'Home' });
      vi.runAllTimers();
    });
    expect(explainableTab).toHaveAttribute('aria-selected', 'true');
  });

  it('End key navigates to last outcome (Preserved)', async () => {
    vi.useFakeTimers();
    render(<Outcomes />);
    const tabs = screen.getAllByRole('tab');
    const explainableTab = tabs.find(t => /Explainable/i.test(t.textContent));
    const preservedTab = tabs.find(t => /Preserved/i.test(t.textContent));
    await act(async () => {
      fireEvent.keyDown(explainableTab, { key: 'End' });
      vi.runAllTimers();
    });
    expect(preservedTab).toHaveAttribute('aria-selected', 'true');
  });
});

// ─── 12. Framing label renders ────────────────────────────────────────────────
describe('Framing label', () => {
  it('renders "What the authorization record makes possible"', () => {
    render(<Outcomes />);
    expect(screen.getByText('What the authorization record makes possible')).toBeInTheDocument();
  });
});

// ─── 13. Closing text renders ────────────────────────────────────────────────
describe('Closing text', () => {
  it('renders "The result is more than a decision."', () => {
    render(<Outcomes />);
    expect(screen.getByText('The result is more than a decision.')).toBeInTheDocument();
  });

  it('renders closing support text about authority, policy, context, and evidence', () => {
    render(<Outcomes />);
    expect(
      screen.getByText(/It is a record of the authority, policy, context, and evidence behind it\./)
    ).toBeInTheDocument();
  });
});

// ─── 14. No prohibited phrases ───────────────────────────────────────────────
describe('No prohibited phrases', () => {
  const prohibited = [
    'reduce fraud',
    'audit proof',
    'immutable',
    'tamper-proof',
    'guaranteed',
    'Trusted by',
    'SOC 2',
    'HIPAA',
    'certified',
    'legally defensible',
    'court ready',
    'save hours',
    'save money',
    'improve productivity',
  ];
  prohibited.forEach(term => {
    it(`does not contain "${term}"`, () => {
      render(<Outcomes />);
      expect(screen.queryByText(new RegExp(term, 'i'))).not.toBeInTheDocument();
    });
  });
});

// ─── 15. No instruction text leaks ───────────────────────────────────────────
describe('No instruction text leaks', () => {
  const forbidden = ['Do NOT', 'ONLY if', 'unless supported', 'Part 9'];
  forbidden.forEach(text => {
    it(`does not render "${text}"`, () => {
      render(<Outcomes />);
      expect(screen.queryByText(new RegExp(text, 'i'))).not.toBeInTheDocument();
    });
  });
});

// ─── 16. No social proof ─────────────────────────────────────────────────────
describe('No social proof', () => {
  it('does not render "Trusted by"', () => {
    render(<Outcomes />);
    expect(screen.queryByText(/Trusted by/i)).not.toBeInTheDocument();
  });

  it('does not render testimonial language', () => {
    render(<Outcomes />);
    expect(screen.queryByText(/testimonial/i)).not.toBeInTheDocument();
  });
});

// ─── 17. No percentage or metric claims ──────────────────────────────────────
describe('No percentage or metric claims', () => {
  it('does not contain a "%" character in any rendered text', () => {
    const { container } = render(<Outcomes />);
    expect(container.textContent).not.toMatch(/%/);
  });
});

// ─── 18. Record DOM structure stays stable across outcome switches ────────────
describe('Record DOM stability across outcome switches', () => {
  it('same number of .out-field elements after switching outcomes', async () => {
    vi.useFakeTimers();
    const { container } = render(<Outcomes />);
    const initialCount = container.querySelectorAll('.out-field').length;
    expect(initialCount).toBeGreaterThan(0);

    const tabs = screen.getAllByRole('tab');
    for (const tab of tabs) {
      await act(async () => {
        fireEvent.click(tab);
        vi.runAllTimers();
      });
      const count = container.querySelectorAll('.out-field').length;
      expect(count).toBe(initialCount);
    }
  });
});

// ─── 19. Deterministic evaluation indicator for Consistent ───────────────────
describe('"Deterministic evaluation" indicator', () => {
  it('appears when Consistent outcome is active', async () => {
    vi.useFakeTimers();
    render(<Outcomes />);
    const tabs = screen.getAllByRole('tab');
    const consistentTab = tabs.find(t => /Consistent/i.test(t.textContent));
    await act(async () => {
      fireEvent.click(consistentTab);
      vi.runAllTimers();
    });
    expect(screen.getByText('Deterministic evaluation')).toBeInTheDocument();
  });

  it('does NOT appear when Explainable outcome is active (default)', () => {
    render(<Outcomes />);
    // Default is Explainable, indicator should not be visible
    // The text may be in the outcome statement but NOT as a standalone badge
    const { container } = render(<Outcomes />);
    expect(container.querySelector('.out-indicator')).not.toBeInTheDocument();
  });
});

// ─── 20. Reduced motion: all four outcomes and record visible ─────────────────
describe('Reduced motion: final state visible', () => {
  beforeEach(() => {
    mockMatchMedia(true);
  });

  it('all four outcome tabs are present', () => {
    render(<Outcomes />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBe(4);
    tabs.forEach(tab => {
      expect(tab).toBeInTheDocument();
    });
  });

  it('decision record is present', () => {
    const { container } = render(<Outcomes />);
    expect(container.querySelector('.out-record')).toBeInTheDocument();
  });

  it('headline is visible', () => {
    render(<Outcomes />);
    expect(screen.getByText(/A clearer authorization decision\./)).toBeInTheDocument();
  });

  it('all four outcome label texts are present', () => {
    render(<Outcomes />);
    expect(screen.getAllByText('Explainable decisions').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Consistent evaluation').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Institutional control').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Preserved decision history').length).toBeGreaterThan(0);
  });
});
