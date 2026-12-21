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

import Implementation from '../components/Implementation';

// ─── 1. Renders without crashing ──────────────────────────────────────────────
describe('Implementation — renders', () => {
  it('renders without crashing', () => {
    expect(() => render(<Implementation />)).not.toThrow();
  });
});

// ─── 2. All 6 stage labels render in order ────────────────────────────────────
describe('All 6 stage labels render in order', () => {
  it('renders all six stage labels', () => {
    render(<Implementation />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBe(6);

    const expectedLabels = [
      'Define the boundary',
      'Map authority',
      'Assign responsibility',
      'Define the request and result',
      'Validate representative cases',
      'Expand the scope',
    ];

    expectedLabels.forEach((label) => {
      const match = tabs.find(t => t.textContent.includes(label));
      expect(match).toBeTruthy();
    });
  });

  it('stages render in order 01–06', () => {
    render(<Implementation />);
    const tabs = screen.getAllByRole('tab');
    const labelOrder = tabs.map(t => t.textContent.trim());
    expect(labelOrder[0]).toContain('Define the boundary');
    expect(labelOrder[1]).toContain('Map authority');
    expect(labelOrder[2]).toContain('Assign responsibility');
    expect(labelOrder[3]).toContain('Define the request and result');
    expect(labelOrder[4]).toContain('Validate representative cases');
    expect(labelOrder[5]).toContain('Expand the scope');
  });
});

// ─── 3. Default active stage is Stage 01 ─────────────────────────────────────
describe('Default active stage', () => {
  it('Stage 01 tab has aria-selected="true" by default', () => {
    render(<Implementation />);
    const tabs = screen.getAllByRole('tab');
    const stage01Tab = tabs.find(t => t.textContent.includes('Define the boundary'));
    expect(stage01Tab).toHaveAttribute('aria-selected', 'true');
  });

  it('all other stages have aria-selected="false" by default', () => {
    render(<Implementation />);
    const tabs = screen.getAllByRole('tab');
    const inactive = tabs.filter(t => t.getAttribute('aria-selected') === 'false');
    expect(inactive.length).toBe(5);
  });
});

// ─── 4. Stage 1 shows Actor, Action, Resource values ─────────────────────────
describe('Stage 1 — boundary values visible', () => {
  it('shows actor Sarah Mitchell', () => {
    render(<Implementation />);
    expect(screen.getByText('Sarah Mitchell')).toBeInTheDocument();
  });

  it('shows action Initiate wire transfer', () => {
    render(<Implementation />);
    expect(screen.getByText('Initiate wire transfer')).toBeInTheDocument();
  });

  it('shows resource Morrison Family Trust', () => {
    render(<Implementation />);
    expect(screen.getByText('Morrison Family Trust')).toBeInTheDocument();
  });
});

// ─── 5. Selecting Stage 2 activates it and shows authority source / evidence ──
describe('Stage 2 — authority values', () => {
  it('selecting Stage 02 shows authority source and evidence', async () => {
    vi.useFakeTimers();
    render(<Implementation />);
    const tabs = screen.getAllByRole('tab');
    const stage02Tab = tabs.find(t => t.textContent.includes('Map authority'));
    await act(async () => {
      fireEvent.click(stage02Tab);
      vi.runAllTimers();
    });
    expect(stage02Tab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Durable Power of Attorney')).toBeInTheDocument();
    expect(screen.getByText('POA §7.2')).toBeInTheDocument();
  });
});

// ─── 6. Selecting Stage 4 shows authorization result (exact decision) ─────────
describe('Stage 4 — authorization result', () => {
  it('selecting Stage 04 shows "Review required" as authorization result', async () => {
    vi.useFakeTimers();
    render(<Implementation />);
    const tabs = screen.getAllByRole('tab');
    const stage04Tab = tabs.find(t => t.textContent.includes('Define the request and result'));
    await act(async () => {
      fireEvent.click(stage04Tab);
      vi.runAllTimers();
    });
    expect(stage04Tab).toHaveAttribute('aria-selected', 'true');
    // "Review required" is the exact authorization result from Hero.jsx
    const matches = screen.getAllByText('Review required');
    expect(matches.length).toBeGreaterThan(0);
  });
});

// ─── 7. Stage 5 review-required path renders "Institutional review required" ──
describe('Stage 5 — review-required path', () => {
  it('Stage 05 shows "Institutional review required"', async () => {
    vi.useFakeTimers();
    render(<Implementation />);
    const tabs = screen.getAllByRole('tab');
    const stage05Tab = tabs.find(t => t.textContent.includes('Validate representative cases'));
    await act(async () => {
      fireEvent.click(stage05Tab);
      vi.runAllTimers();
    });
    expect(screen.getByText('Institutional review required')).toBeInTheDocument();
  });
});

// ─── 8. ArrowDown keyboard nav moves to next stage ────────────────────────────
describe('Keyboard navigation', () => {
  it('ArrowDown from Stage 01 moves to Stage 02', async () => {
    vi.useFakeTimers();
    render(<Implementation />);
    const tabs = screen.getAllByRole('tab');
    const stage01Tab = tabs.find(t => t.textContent.includes('Define the boundary'));
    const stage02Tab = tabs.find(t => t.textContent.includes('Map authority'));
    await act(async () => {
      fireEvent.keyDown(stage01Tab, { key: 'ArrowDown' });
      vi.runAllTimers();
    });
    expect(stage02Tab).toHaveAttribute('aria-selected', 'true');
  });

  it('ArrowUp from Stage 02 moves back to Stage 01', async () => {
    vi.useFakeTimers();
    render(<Implementation />);
    const tabs = screen.getAllByRole('tab');
    const stage01Tab = tabs.find(t => t.textContent.includes('Define the boundary'));
    const stage02Tab = tabs.find(t => t.textContent.includes('Map authority'));
    await act(async () => {
      fireEvent.click(stage02Tab);
      vi.runAllTimers();
    });
    await act(async () => {
      fireEvent.keyDown(stage02Tab, { key: 'ArrowUp' });
      vi.runAllTimers();
    });
    expect(stage01Tab).toHaveAttribute('aria-selected', 'true');
  });

  it('Home key navigates to Stage 01', async () => {
    vi.useFakeTimers();
    render(<Implementation />);
    const tabs = screen.getAllByRole('tab');
    const stage01Tab = tabs.find(t => t.textContent.includes('Define the boundary'));
    const stage06Tab = tabs.find(t => t.textContent.includes('Expand the scope'));
    await act(async () => {
      fireEvent.click(stage06Tab);
      vi.runAllTimers();
    });
    await act(async () => {
      fireEvent.keyDown(stage06Tab, { key: 'Home' });
      vi.runAllTimers();
    });
    expect(stage01Tab).toHaveAttribute('aria-selected', 'true');
  });

  it('End key navigates to Stage 06', async () => {
    vi.useFakeTimers();
    render(<Implementation />);
    const tabs = screen.getAllByRole('tab');
    const stage01Tab = tabs.find(t => t.textContent.includes('Define the boundary'));
    const stage06Tab = tabs.find(t => t.textContent.includes('Expand the scope'));
    await act(async () => {
      fireEvent.keyDown(stage01Tab, { key: 'End' });
      vi.runAllTimers();
    });
    expect(stage06Tab).toHaveAttribute('aria-selected', 'true');
  });
});

// ─── 9. Blueprint shell is same DOM element across stage changes ───────────────
describe('Blueprint shell stability', () => {
  it('blueprint panel is same DOM element across stage changes', async () => {
    vi.useFakeTimers();
    const { container } = render(<Implementation />);

    const getBlueprintEl = () => container.querySelector('#imp-blueprint');
    const initial = getBlueprintEl();
    expect(initial).toBeTruthy();

    const tabs = screen.getAllByRole('tab');
    for (const tab of tabs) {
      await act(async () => {
        fireEvent.click(tab);
        vi.runAllTimers();
      });
      const current = getBlueprintEl();
      // Same DOM node — no remount
      expect(current).toBe(initial);
    }
  });
});

// ─── 10. Cumulative state: at Stage 3, regions 0–2 populated; 3–5 placeholder ─
describe('Cumulative state at Stage 3', () => {
  it('at Stage 03, boundary/authority/responsibility regions are populated, request/validate/expand are placeholder', async () => {
    vi.useFakeTimers();
    const { container } = render(<Implementation />);

    const tabs = screen.getAllByRole('tab');
    const stage03Tab = tabs.find(t => t.textContent.includes('Assign responsibility'));
    await act(async () => {
      fireEvent.click(stage03Tab);
      vi.runAllTimers();
    });

    // Populated regions: boundary, authority, responsibility
    expect(container.querySelector('[data-region="boundary"]').className).toMatch(/imp-region--populated/);
    expect(container.querySelector('[data-region="authority"]').className).toMatch(/imp-region--populated/);
    // active stage also gets populated class
    expect(container.querySelector('[data-region="responsibility"]').className).toMatch(/imp-region--populated/);

    // Placeholder regions: request, validate, expand
    expect(container.querySelector('[data-region="request"]').className).toMatch(/imp-region--placeholder/);
    expect(container.querySelector('[data-region="validate"]').className).toMatch(/imp-region--placeholder/);
    expect(container.querySelector('[data-region="expand"]').className).toMatch(/imp-region--placeholder/);
  });
});

// ─── 11. Going backward: Stage 6 then Stage 2 — Stage 6 region returns to placeholder ──
describe('Backward navigation cumulative state', () => {
  it('after going from Stage 06 back to Stage 02, Stage 06 region is placeholder', async () => {
    vi.useFakeTimers();
    const { container } = render(<Implementation />);

    const tabs = screen.getAllByRole('tab');
    const stage06Tab = tabs.find(t => t.textContent.includes('Expand the scope'));
    const stage02Tab = tabs.find(t => t.textContent.includes('Map authority'));

    // Go to Stage 06
    await act(async () => {
      fireEvent.click(stage06Tab);
      vi.runAllTimers();
    });
    // Verify expand is populated at stage 06
    expect(container.querySelector('[data-region="expand"]').className).toMatch(/imp-region--populated/);

    // Go back to Stage 02
    await act(async () => {
      fireEvent.click(stage02Tab);
      vi.runAllTimers();
    });
    // expand should now be placeholder
    expect(container.querySelector('[data-region="expand"]').className).toMatch(/imp-region--placeholder/);
    // validate should be placeholder
    expect(container.querySelector('[data-region="validate"]').className).toMatch(/imp-region--placeholder/);
    // request should be placeholder
    expect(container.querySelector('[data-region="request"]').className).toMatch(/imp-region--placeholder/);
  });
});

// ─── 12. Stage 6 shows all six regions populated ─────────────────────────────
describe('Stage 6 — all regions populated', () => {
  it('at Stage 06, all six regions are populated', async () => {
    vi.useFakeTimers();
    const { container } = render(<Implementation />);

    const tabs = screen.getAllByRole('tab');
    const stage06Tab = tabs.find(t => t.textContent.includes('Expand the scope'));
    await act(async () => {
      fireEvent.click(stage06Tab);
      vi.runAllTimers();
    });

    const regions = ['boundary', 'authority', 'responsibility', 'request', 'validate', 'expand'];
    regions.forEach(regionId => {
      const el = container.querySelector(`[data-region="${regionId}"]`);
      expect(el).toBeTruthy();
      expect(el.className).toMatch(/imp-region--populated/);
    });
  });
});

// ─── 13. Blueprint label renders ─────────────────────────────────────────────
describe('Blueprint label', () => {
  it('renders "Illustrative implementation blueprint" label', () => {
    render(<Implementation />);
    const matches = screen.getAllByText('Illustrative implementation blueprint');
    expect(matches.length).toBeGreaterThan(0);
  });
});

// ─── 14. No prohibited terms ─────────────────────────────────────────────────
describe('No prohibited terms', () => {
  const prohibited = [
    'Go live in',
    'Deploy in weeks',
    'One-click',
    'Plug and play',
    'No engineering required',
    'Zero-code',
    'Instant rollout',
    'Turnkey',
    'API contract',
    'REST API',
    'SDK',
    'webhook',
    'SSO',
    'SAML',
    'OAuth',
    'SCIM',
  ];
  prohibited.forEach(term => {
    it(`does not contain "${term}"`, () => {
      const { container } = render(<Implementation />);
      expect(container.textContent).not.toMatch(new RegExp(term, 'i'));
    });
  });
});

// ─── 15. No instruction text leaks ───────────────────────────────────────────
describe('No instruction text leaks', () => {
  const forbidden = [
    'Do NOT',
    'TRANSPORT-NEUTRAL',
    'unless verified',
    'API contract',
  ];
  forbidden.forEach(text => {
    it(`does not render "${text}"`, () => {
      const { container } = render(<Implementation />);
      expect(container.textContent).not.toMatch(new RegExp(text, 'i'));
    });
  });
});

// ─── 16. No compliance terms ─────────────────────────────────────────────────
describe('No compliance terms', () => {
  const complianceTerms = ['HIPAA', 'SOC 2', 'certified'];
  complianceTerms.forEach(term => {
    it(`does not contain "${term}"`, () => {
      const { container } = render(<Implementation />);
      expect(container.textContent).not.toMatch(new RegExp(term, 'i'));
    });
  });
});

// ─── 17. Closing text renders ────────────────────────────────────────────────
describe('Closing text', () => {
  it('renders "Start with a bounded authorization problem."', () => {
    render(<Implementation />);
    expect(screen.getByText('Start with a bounded authorization problem.')).toBeInTheDocument();
  });

  it('renders "Expand only when the model is understood."', () => {
    render(<Implementation />);
    expect(screen.getByText('Expand only when the model is understood.')).toBeInTheDocument();
  });

  it('renders closing support text about institutional fit', () => {
    render(<Implementation />);
    expect(
      screen.getByText(/FieldCore is designed to fit around the institution/)
    ).toBeInTheDocument();
  });
});

// ─── 18. Reduced motion: all stage labels and blueprint visible ───────────────
describe('Reduced motion — final state visible', () => {
  beforeEach(() => {
    mockMatchMedia(true);
  });

  it('all six stage tabs are present', () => {
    render(<Implementation />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBe(6);
    tabs.forEach(tab => expect(tab).toBeInTheDocument());
  });

  it('blueprint panel is present', () => {
    const { container } = render(<Implementation />);
    expect(container.querySelector('#imp-blueprint')).toBeInTheDocument();
  });

  it('headline is visible', () => {
    render(<Implementation />);
    expect(screen.getByText(/Start with one authorization boundary\./)).toBeInTheDocument();
  });

  it('all six stage labels are present', () => {
    render(<Implementation />);
    expect(screen.getByText(/Define the boundary/)).toBeInTheDocument();
    expect(screen.getByText(/Map authority/)).toBeInTheDocument();
    expect(screen.getByText(/Assign responsibility/)).toBeInTheDocument();
    expect(screen.getByText(/Define the request and result/)).toBeInTheDocument();
    expect(screen.getByText(/Validate representative cases/)).toBeInTheDocument();
    expect(screen.getByText(/Expand the scope/)).toBeInTheDocument();
  });
});
