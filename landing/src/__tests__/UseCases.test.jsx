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

import UseCases from '../components/UseCases';

// ─── 1. Renders without crashing ──────────────────────────────────────────────
describe('UseCases section — renders', () => {
  it('renders without crashing', () => {
    expect(() => render(<UseCases />)).not.toThrow();
  });

  it('renders with id="use-cases"', () => {
    const { container } = render(<UseCases />);
    expect(container.querySelector('#use-cases')).toBeInTheDocument();
  });
});

// ─── 2. All four industries present in order ──────────────────────────────────
describe('All four industry tabs are present in order', () => {
  it('renders Banking & wealth tab', () => {
    render(<UseCases />);
    expect(screen.getByRole('tab', { name: /Banking & wealth/ })).toBeInTheDocument();
  });

  it('renders Healthcare tab', () => {
    render(<UseCases />);
    expect(screen.getByRole('tab', { name: /Healthcare/ })).toBeInTheDocument();
  });

  it('renders Legal & corporate tab', () => {
    render(<UseCases />);
    expect(screen.getByRole('tab', { name: /Legal & corporate/ })).toBeInTheDocument();
  });

  it('renders Critical operations tab', () => {
    render(<UseCases />);
    expect(screen.getByRole('tab', { name: /Critical operations/ })).toBeInTheDocument();
  });

  it('industries are in correct order', () => {
    render(<UseCases />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBe(4);
    expect(tabs[0]).toHaveTextContent('Banking & wealth');
    expect(tabs[1]).toHaveTextContent('Healthcare');
    expect(tabs[2]).toHaveTextContent('Legal & corporate');
    expect(tabs[3]).toHaveTextContent('Critical operations');
  });
});

// ─── 3. Default active is Banking & wealth ────────────────────────────────────
describe('Default active industry is Banking & wealth', () => {
  it('Banking & wealth tab has aria-selected="true" by default', () => {
    render(<UseCases />);
    const tab = screen.getByRole('tab', { name: /Banking & wealth/ });
    expect(tab).toHaveAttribute('aria-selected', 'true');
  });

  it('other tabs have aria-selected="false" by default', () => {
    render(<UseCases />);
    const otherTabs = [
      screen.getByRole('tab', { name: /Healthcare/ }),
      screen.getByRole('tab', { name: /Legal & corporate/ }),
      screen.getByRole('tab', { name: /Critical operations/ }),
    ];
    otherTabs.forEach(tab => {
      expect(tab).toHaveAttribute('aria-selected', 'false');
    });
  });

  it('active tab has tabIndex=0', () => {
    render(<UseCases />);
    const tab = screen.getByRole('tab', { name: /Banking & wealth/ });
    expect(tab).toHaveAttribute('tabindex', '0');
  });

  it('inactive tabs have tabIndex=-1', () => {
    render(<UseCases />);
    const tabs = screen.getAllByRole('tab');
    const inactive = tabs.filter(t => t.getAttribute('aria-selected') === 'false');
    inactive.forEach(t => expect(t).toHaveAttribute('tabindex', '-1'));
  });
});

// ─── 4. Banking decision is "Review required" (not "Authorized") ──────────────
describe('Banking & wealth decision', () => {
  it('shows "Review required" as the decision for Banking & wealth', () => {
    render(<UseCases />);
    expect(screen.getByText('Review required')).toBeInTheDocument();
  });

  it('does NOT show "Authorized" as the Banking decision', () => {
    render(<UseCases />);
    // "Authorized" should not appear at all
    expect(screen.queryByText(/^Authorized$/)).not.toBeInTheDocument();
  });
});

// ─── 5. All five input field labels render for Banking ────────────────────────
describe('Five input field labels render for Banking', () => {
  it('shows Actor label', () => {
    render(<UseCases />);
    // dt elements with label text
    const labels = screen.getAllByText('Actor');
    expect(labels.length).toBeGreaterThan(0);
  });

  it('shows Action label', () => {
    render(<UseCases />);
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('shows Resource label', () => {
    render(<UseCases />);
    expect(screen.getByText('Resource')).toBeInTheDocument();
  });

  it('shows Authority label', () => {
    render(<UseCases />);
    expect(screen.getByText('Authority')).toBeInTheDocument();
  });

  it('shows Policy / conditions label', () => {
    render(<UseCases />);
    expect(screen.getByText('Policy / conditions')).toBeInTheDocument();
  });
});

// ─── 6. Switching to Healthcare updates Actor and Action ─────────────────────
describe('Switching to Healthcare updates inputs', () => {
  it('clicking Healthcare updates Actor to David Sato', async () => {
    vi.useFakeTimers();
    render(<UseCases />);
    const tab = screen.getByRole('tab', { name: /Healthcare/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    expect(screen.getByText('David Sato')).toBeInTheDocument();
  });

  it('clicking Healthcare updates Action to Surgical consent', async () => {
    vi.useFakeTimers();
    render(<UseCases />);
    const tab = screen.getByRole('tab', { name: /Healthcare/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    expect(screen.getByText('Surgical consent')).toBeInTheDocument();
  });
});

// ─── 7. Switching to Legal & corporate updates Actor and Action ───────────────
describe('Switching to Legal & corporate updates inputs', () => {
  it('clicking Legal & corporate updates Actor to Rachel Okonkwo', async () => {
    vi.useFakeTimers();
    render(<UseCases />);
    const tab = screen.getByRole('tab', { name: /Legal & corporate/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    expect(screen.getByText('Rachel Okonkwo')).toBeInTheDocument();
  });

  it('clicking Legal & corporate updates Action to Execute procurement contract', async () => {
    vi.useFakeTimers();
    render(<UseCases />);
    const tab = screen.getByRole('tab', { name: /Legal & corporate/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    expect(screen.getByText('Execute procurement contract')).toBeInTheDocument();
  });
});

// ─── 8. Critical operations shows "Authorization decision" ────────────────────
describe('Critical operations shows neutral decision', () => {
  it('clicking Critical operations shows "Authorization decision"', async () => {
    vi.useFakeTimers();
    render(<UseCases />);
    const tab = screen.getByRole('tab', { name: /Critical operations/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    expect(screen.getByText('Authorization decision')).toBeInTheDocument();
  });
});

// ─── 9. ArrowDown keyboard nav moves to next tab ─────────────────────────────
describe('Keyboard navigation', () => {
  it('ArrowDown from Banking & wealth moves to Healthcare', async () => {
    vi.useFakeTimers();
    render(<UseCases />);
    const bankingTab = screen.getByRole('tab', { name: /Banking & wealth/ });
    await act(async () => {
      fireEvent.keyDown(bankingTab, { key: 'ArrowDown' });
      vi.runAllTimers();
    });
    const healthcareTab = screen.getByRole('tab', { name: /Healthcare/ });
    expect(healthcareTab).toHaveAttribute('aria-selected', 'true');
  });

  it('ArrowDown can step through all four industries', async () => {
    vi.useFakeTimers();
    render(<UseCases />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBe(4);

    for (let i = 0; i < 3; i++) {
      const currentTab = tabs[i];
      await act(async () => {
        fireEvent.keyDown(currentTab, { key: 'ArrowDown' });
        vi.runAllTimers();
      });
    }
    expect(tabs[3]).toHaveAttribute('aria-selected', 'true');
  });

  it('Home key navigates to first industry', async () => {
    vi.useFakeTimers();
    render(<UseCases />);
    const legalTab = screen.getByRole('tab', { name: /Legal & corporate/ });
    await act(async () => {
      fireEvent.click(legalTab);
      vi.runAllTimers();
    });
    await act(async () => {
      fireEvent.keyDown(legalTab, { key: 'Home' });
      vi.runAllTimers();
    });
    expect(screen.getByRole('tab', { name: /Banking & wealth/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('End key navigates to last industry', async () => {
    vi.useFakeTimers();
    render(<UseCases />);
    const bankingTab = screen.getByRole('tab', { name: /Banking & wealth/ });
    await act(async () => {
      fireEvent.keyDown(bankingTab, { key: 'End' });
      vi.runAllTimers();
    });
    expect(screen.getByRole('tab', { name: /Critical operations/ })).toHaveAttribute('aria-selected', 'true');
  });
});

// ─── 10. "Illustrative scenarios" label renders ───────────────────────────────
describe('"Illustrative scenarios" label', () => {
  it('renders "Illustrative scenarios" label in the frame header', () => {
    render(<UseCases />);
    expect(screen.getByText('Illustrative scenarios')).toBeInTheDocument();
  });
});

// ─── 11. FieldCore layer renders for all 4 industries ────────────────────────
describe('FieldCore authorization layer is present for all industries', () => {
  const industries = ['Banking & wealth', 'Healthcare', 'Legal & corporate', 'Critical operations'];

  industries.forEach(label => {
    it(`uc-fc-layer is present when ${label} is active`, async () => {
      vi.useFakeTimers();
      const { container } = render(<UseCases />);
      const tab = screen.getByRole('tab', { name: new RegExp(label.replace('&', '&')) });
      await act(async () => {
        fireEvent.click(tab);
        vi.runAllTimers();
      });
      expect(container.querySelector('.uc-fc-layer')).toBeInTheDocument();
    });
  });
});

// ─── 12. No Hero six-check trace labels appear in Section 9 ──────────────────
describe('No Hero six-check trace labels appear', () => {
  const forbiddenLabels = [
    'Identity established',
    'Authority instrument located',
    'Actor relationship identified',
    'Resource matched',
    'Requested action identified',
    'Policy evaluated',
  ];

  forbiddenLabels.forEach(label => {
    it(`does not render "${label}"`, () => {
      render(<UseCases />);
      expect(screen.queryByText(new RegExp(label, 'i'))).not.toBeInTheDocument();
    });
  });
});

// ─── 13. "Authorized" does not appear ────────────────────────────────────────
describe('"Authorized" does not appear as a decision', () => {
  it('does not render "Authorized" as a standalone decision', () => {
    render(<UseCases />);
    expect(screen.queryByText(/^Authorized$/)).not.toBeInTheDocument();
  });
});

// ─── 14. No prohibited compliance/marketing terms ────────────────────────────
describe('Prohibited terms do not appear', () => {
  const prohibitedTerms = ['HIPAA', 'GLBA', 'SOX', 'FINRA', 'SOC 2', 'Trusted by', 'Used by', 'certified'];

  prohibitedTerms.forEach(term => {
    it(`does not render "${term}"`, () => {
      render(<UseCases />);
      expect(screen.queryByText(new RegExp(term, 'i'))).not.toBeInTheDocument();
    });
  });
});

// ─── 15. No instruction text leaks ───────────────────────────────────────────
describe('No instruction text leaks onto page', () => {
  it('does not render "Do NOT"', () => {
    render(<UseCases />);
    expect(screen.queryByText(/Do NOT/i)).not.toBeInTheDocument();
  });

  it('does not render "REQUIRED"', () => {
    render(<UseCases />);
    expect(screen.queryByText(/REQUIRED/)).not.toBeInTheDocument();
  });

  it('does not render "medical necessity"', () => {
    render(<UseCases />);
    expect(screen.queryByText(/medical necessity/i)).not.toBeInTheDocument();
  });

  it('does not render "Part 5"', () => {
    render(<UseCases />);
    expect(screen.queryByText(/Part 5/i)).not.toBeInTheDocument();
  });

  it('does not render "Part 7"', () => {
    render(<UseCases />);
    expect(screen.queryByText(/Part 7/i)).not.toBeInTheDocument();
  });
});

// ─── 16. Decision evidence slot renders ──────────────────────────────────────
describe('Decision evidence slot', () => {
  it('renders the evidence preservation text', () => {
    render(<UseCases />);
    expect(
      screen.getByText('Authority, policy, request context, and reasoning preserved together.')
    ).toBeInTheDocument();
  });
});

// ─── 17. Closing text renders ────────────────────────────────────────────────
describe('Closing text', () => {
  it('renders "The context changes."', () => {
    render(<UseCases />);
    expect(screen.getByText('The context changes.')).toBeInTheDocument();
  });

  it('renders closing supporting copy', () => {
    render(<UseCases />);
    expect(
      screen.getByText(/FieldCore evaluates who may do what/)
    ).toBeInTheDocument();
  });
});

// ─── 18. Reduced motion: all four tabs and frame are visible ──────────────────
describe('Reduced motion: final state visible', () => {
  beforeEach(() => {
    mockMatchMedia(true); // prefers-reduced-motion: reduce
  });

  it('all four industry tabs are visible', () => {
    render(<UseCases />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBe(4);
    tabs.forEach(tab => {
      expect(tab).toBeInTheDocument();
    });
  });

  it('use-case frame is present', () => {
    const { container } = render(<UseCases />);
    expect(container.querySelector('.uc-frame')).toBeInTheDocument();
  });

  it('headline is visible', () => {
    render(<UseCases />);
    expect(screen.getByText(/Different institutions\./)).toBeInTheDocument();
  });
});

// ─── Accessibility ────────────────────────────────────────────────────────────
describe('Accessibility', () => {
  it('tablist has an accessible name', () => {
    render(<UseCases />);
    expect(screen.getByRole('tablist', { name: /industry use cases/i })).toBeInTheDocument();
  });

  it('tabpanel has id="uc-tabpanel"', () => {
    const { container } = render(<UseCases />);
    expect(container.querySelector('#uc-tabpanel')).toBeInTheDocument();
  });

  it('tabpanel has role="tabpanel"', () => {
    render(<UseCases />);
    expect(screen.getByRole('tabpanel')).toBeInTheDocument();
  });

  it('section has aria-labelledby pointing to heading', () => {
    const { container } = render(<UseCases />);
    const section = container.querySelector('#use-cases');
    expect(section).toHaveAttribute('aria-labelledby', 'uc-heading');
  });

  it('section headline is present', () => {
    render(<UseCases />);
    expect(screen.getByText(/Different institutions\./)).toBeInTheDocument();
  });
});

// ─── Banking field values ─────────────────────────────────────────────────────
describe('Banking field values from Hero scenarios', () => {
  it('shows Sarah Mitchell as actor', () => {
    render(<UseCases />);
    expect(screen.getByText('Sarah Mitchell')).toBeInTheDocument();
  });

  it('shows Initiate wire transfer as action', () => {
    render(<UseCases />);
    expect(screen.getByText('Initiate wire transfer')).toBeInTheDocument();
  });

  it('shows Morrison Family Trust as resource', () => {
    render(<UseCases />);
    expect(screen.getByText('Morrison Family Trust')).toBeInTheDocument();
  });

  it('shows Durable Power of Attorney as authority', () => {
    render(<UseCases />);
    expect(screen.getByText('Durable Power of Attorney')).toBeInTheDocument();
  });
});
