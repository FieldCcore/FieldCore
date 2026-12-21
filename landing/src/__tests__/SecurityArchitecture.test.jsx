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

import SecurityArchitecture from '../components/SecurityArchitecture';

// ─── 1. Renders without crashing ─────────────────────────────────────────────
describe('SecurityArchitecture — renders', () => {
  it('renders without crashing', () => {
    expect(() => render(<SecurityArchitecture />)).not.toThrow();
  });
});

// ─── 2. All five boundary labels render ──────────────────────────────────────
describe('All five boundary labels render', () => {
  it('renders "Institution boundary"', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText('Institution boundary')).toBeInTheDocument();
  });

  it('renders "Human verification boundary"', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText('Human verification boundary')).toBeInTheDocument();
  });

  it('renders "Capability boundary"', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText('Capability boundary')).toBeInTheDocument();
  });

  it('renders "Machine access boundary"', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText('Machine access boundary')).toBeInTheDocument();
  });

  it('renders "Execution boundary"', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText('Execution boundary')).toBeInTheDocument();
  });
});

// ─── 3. All five boundary statements render without interaction ───────────────
describe('All five boundary statements render at rest', () => {
  it('renders institution isolation statement', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText(/isolated from other institutions/)).toBeInTheDocument();
  });

  it('renders human verification statement', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText(/Only an authenticated human/)).toBeInTheDocument();
  });

  it('renders capability boundary statement', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText(/separate capabilities granted to institutional users/)).toBeInTheDocument();
  });

  it('renders machine access statement', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText(/authenticated machine credentials/)).toBeInTheDocument();
  });

  it('renders execution boundary statement', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText(/executing the underlying action/)).toBeInTheDocument();
  });
});

// ─── 4. "Not generally available" renders for machine access ─────────────────
describe('"Not generally available" renders', () => {
  it('renders the "Not generally available" status label', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText('Not generally available')).toBeInTheDocument();
  });
});

// ─── 5. Human verification statement mentions required elements ───────────────
describe('Human verification statement content', () => {
  it('mentions "authenticated human"', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText(/authenticated human/)).toBeInTheDocument();
  });

  it('mentions "verification capability"', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText(/verification capability/)).toBeInTheDocument();
  });

  it('mentions "active review assignment"', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText(/active review assignment/)).toBeInTheDocument();
  });
});

// ─── 6. AI cannot verify statement renders ───────────────────────────────────
describe('AI cannot verify', () => {
  it('renders "AI and automated processes cannot verify authority"', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText(/AI and automated processes cannot verify authority/)).toBeInTheDocument();
  });
});

// ─── 7. Verification and evaluation are separate capabilities ────────────────
describe('Separate capabilities statement', () => {
  it('describes verification and evaluation as separate capabilities', () => {
    render(<SecurityArchitecture />);
    expect(
      screen.getByText(/Authority verification and authorization evaluation are separate capabilities/)
    ).toBeInTheDocument();
  });
});

// ─── 8. Execution statement mentions existing systems and executing the action ─
describe('Execution boundary statement content', () => {
  it('mentions existing systems and executing the action', () => {
    render(<SecurityArchitecture />);
    const { container } = render(<SecurityArchitecture />);
    expect(container.textContent).toMatch(/existing systems/);
    expect(container.textContent).toMatch(/executing the underlying action/);
  });
});

// ─── 9. "Security boundaries around authorization" label renders ───────────────
describe('Map label renders', () => {
  it('renders "Security boundaries around authorization"', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText('Security boundaries around authorization')).toBeInTheDocument();
  });
});

// ─── 10. Map element with correct aria-label exists ───────────────────────────
describe('Architecture map aria-label', () => {
  it('has a region with aria-label "Authorization security boundary map"', () => {
    render(<SecurityArchitecture />);
    expect(
      screen.getByRole('region', { name: 'Authorization security boundary map' })
    ).toBeInTheDocument();
  });
});

// ─── 11. Closing text renders ─────────────────────────────────────────────────
describe('Closing text renders', () => {
  it('renders "Security boundaries should be explicit before the action happens."', () => {
    render(<SecurityArchitecture />);
    expect(
      screen.getByText('Security boundaries should be explicit before the action happens.')
    ).toBeInTheDocument();
  });
});

// ─── 12. No prohibited security terms ────────────────────────────────────────
describe('No prohibited security terms', () => {
  const prohibited = [
    'zero trust',
    'military-grade',
    'bank-grade',
    'encrypted at rest',
    'encrypted in transit',
    'immutable',
    'tamper-proof',
    'audit-proof',
    '24/7 monitoring',
    'penetration tested',
    'independently audited',
    'SAML',
    'SCIM',
    'MFA',
    'least privilege guaranteed',
    'unhackable',
    'breach-proof',
  ];

  prohibited.forEach(term => {
    it(`does not contain "${term}"`, () => {
      const { container } = render(<SecurityArchitecture />);
      expect(container.textContent).not.toMatch(new RegExp(term, 'i'));
    });
  });

  // SSO tested separately to avoid false positive from "Session"
  it('does not contain standalone "SSO"', () => {
    const { container } = render(<SecurityArchitecture />);
    expect(container.textContent).not.toMatch(/\bSSO\b/);
  });
});

// ─── 13. No compliance certification terms ────────────────────────────────────
describe('No compliance terms', () => {
  const complianceTerms = [
    'SOC 2',
    'ISO 27001',
    'HIPAA',
    'PCI DSS',
    'FedRAMP',
    'NIST',
    'FIPS',
    'certified',
    'compliant',
  ];

  complianceTerms.forEach(term => {
    it(`does not contain "${term}"`, () => {
      const { container } = render(<SecurityArchitecture />);
      expect(container.textContent).not.toMatch(new RegExp(term, 'i'));
    });
  });
});

// ─── 14. No instruction text leaks ───────────────────────────────────────────
describe('No instruction text leaks', () => {
  const forbidden = [
    'Do NOT',
    'NOT ESTABLISHED',
    'source of truth',
    'testable list',
    'PART 8',
  ];

  forbidden.forEach(text => {
    it(`does not render "${text}"`, () => {
      const { container } = render(<SecurityArchitecture />);
      expect(container.textContent).not.toMatch(new RegExp(text, 'i'));
    });
  });
});

// ─── 15. Reduced-motion: all five boundaries and map visible ──────────────────
describe('Reduced motion — final state visible', () => {
  beforeEach(() => {
    mockMatchMedia(true);
  });

  it('all five boundary labels are present', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText('Institution boundary')).toBeInTheDocument();
    expect(screen.getByText('Human verification boundary')).toBeInTheDocument();
    expect(screen.getByText('Capability boundary')).toBeInTheDocument();
    expect(screen.getByText('Machine access boundary')).toBeInTheDocument();
    expect(screen.getByText('Execution boundary')).toBeInTheDocument();
  });

  it('all five boundary statements are present', () => {
    render(<SecurityArchitecture />);
    expect(screen.getByText(/isolated from other institutions/)).toBeInTheDocument();
    expect(screen.getByText(/Only an authenticated human/)).toBeInTheDocument();
    expect(screen.getByText(/separate capabilities granted/)).toBeInTheDocument();
    expect(screen.getByText(/authenticated machine credentials/)).toBeInTheDocument();
    expect(screen.getByText(/executing the underlying action/)).toBeInTheDocument();
  });

  it('architecture map is present', () => {
    render(<SecurityArchitecture />);
    expect(
      screen.getByRole('region', { name: 'Authorization security boundary map' })
    ).toBeInTheDocument();
  });
});
