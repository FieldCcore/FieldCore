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

import ComplianceAssurance from '../components/ComplianceAssurance';

// ─── 1. Renders without crashing ─────────────────────────────────────────────
describe('ComplianceAssurance — renders', () => {
  it('renders without crashing', () => {
    expect(() => render(<ComplianceAssurance />)).not.toThrow();
  });
});

// ─── 2. All five state labels render in order as an ordered list ──────────────
describe('Five chain state labels render in order', () => {
  it('renders all five labels in an ordered list', () => {
    const { container } = render(<ComplianceAssurance />);
    const ol = container.querySelector('ol.asm-chain');
    expect(ol).toBeInTheDocument();
    const items = ol.querySelectorAll('li');
    expect(items).toHaveLength(5);
  });

  it('renders "Implemented control"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Implemented control')).toBeInTheDocument();
  });

  it('renders "Evidence"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Evidence')).toBeInTheDocument();
  });

  it('renders "Framework mapping"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Framework mapping')).toBeInTheDocument();
  });

  it('renders "Independent assurance"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Independent assurance')).toBeInTheDocument();
  });

  it('renders "Public claim"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Public claim')).toBeInTheDocument();
  });
});

// ─── 3. Current status statement renders exactly ─────────────────────────────
describe('Current public status statement', () => {
  it('renders exactly "FieldCore does not currently claim any external certification or attestation."', () => {
    render(<ComplianceAssurance />);
    expect(
      screen.getByText('FieldCore does not currently claim any external certification or attestation.')
    ).toBeInTheDocument();
  });
});

// ─── 4. Tags for state 01 render ─────────────────────────────────────────────
describe('State 01 tags render', () => {
  it('renders "Product behavior"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Product behavior')).toBeInTheDocument();
  });

  it('renders "Access boundary"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Access boundary')).toBeInTheDocument();
  });

  it('renders "Verification rule"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Verification rule')).toBeInTheDocument();
  });

  it('renders "Authorization logic"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Authorization logic')).toBeInTheDocument();
  });

  it('renders "Decision evidence"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Decision evidence')).toBeInTheDocument();
  });
});

// ─── 5. Tags for state 02 render ─────────────────────────────────────────────
describe('State 02 tags render', () => {
  it('renders "Control description"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Control description')).toBeInTheDocument();
  });

  it('renders "System behavior"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('System behavior')).toBeInTheDocument();
  });

  it('renders "Configuration evidence"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Configuration evidence')).toBeInTheDocument();
  });

  it('renders "Decision records"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Decision records')).toBeInTheDocument();
  });

  it('renders "Operating evidence"', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Operating evidence')).toBeInTheDocument();
  });
});

// ─── 6. States 03, 04, 05 have no tags ───────────────────────────────────────
describe('States 03, 04, 05 have no tags', () => {
  it('state 03 (Framework mapping) has no asm-state-tags element', () => {
    const { container } = render(<ComplianceAssurance />);
    const ol = container.querySelector('ol.asm-chain');
    const items = ol.querySelectorAll('li');
    const state03 = items[2];
    expect(state03.querySelector('.asm-state-tags')).toBeNull();
  });

  it('state 04 (Independent assurance) has no asm-state-tags element', () => {
    const { container } = render(<ComplianceAssurance />);
    const ol = container.querySelector('ol.asm-chain');
    const items = ol.querySelectorAll('li');
    const state04 = items[3];
    expect(state04.querySelector('.asm-state-tags')).toBeNull();
  });

  it('state 05 (Public claim) has no asm-state-tags element', () => {
    const { container } = render(<ComplianceAssurance />);
    const ol = container.querySelector('ol.asm-chain');
    const items = ol.querySelectorAll('li');
    const state05 = items[4];
    expect(state05.querySelector('.asm-state-tags')).toBeNull();
  });
});

// ─── 7. No completion/status indicators render ───────────────────────────────
describe('No completion or status indicators', () => {
  const forbidden = ['completed', 'in progress', 'planned', 'mapped', 'coming soon'];

  forbidden.forEach(term => {
    it(`does not render "${term}"`, () => {
      const { container } = render(<ComplianceAssurance />);
      expect(container.textContent.toLowerCase()).not.toContain(term.toLowerCase());
    });
  });
});

// ─── 8. No framework names render ────────────────────────────────────────────
describe('No framework names render', () => {
  const frameworks = ['SOC 2', 'ISO', 'HIPAA', 'GLBA', 'PCI', 'FedRAMP', 'NIST', 'GDPR'];

  frameworks.forEach(name => {
    it(`does not render framework name "${name}"`, () => {
      const { container } = render(<ComplianceAssurance />);
      expect(container.textContent).not.toMatch(new RegExp(name, 'i'));
    });
  });
});

// ─── 9. No prohibited phrases render ─────────────────────────────────────────
describe('No Part 9 prohibited phrases', () => {
  const prohibited = [
    'SOC 2 compliant',
    'ISO certified',
    'independently audited',
    'penetration tested',
    'audit ready',
    'regulator approved',
    'built for compliance',
    'certification ready',
  ];

  prohibited.forEach(phrase => {
    it(`does not render "${phrase}"`, () => {
      const { container } = render(<ComplianceAssurance />);
      expect(container.textContent).not.toMatch(new RegExp(phrase, 'i'));
    });
  });
});

// ─── 10. No instruction text leaks ───────────────────────────────────────────
describe('No instruction text leaks', () => {
  const forbidden = [
    'Do NOT',
    'source of truth',
    'OFF BY DEFAULT',
    'testable list',
    'PART 9',
    'authoritative source',
  ];

  forbidden.forEach(text => {
    it(`does not render "${text}"`, () => {
      const { container } = render(<ComplianceAssurance />);
      expect(container.textContent).not.toMatch(new RegExp(text, 'i'));
    });
  });
});

// ─── 11. Assurance-category reference does NOT render ────────────────────────
describe('No assurance-category reference', () => {
  it('does not render "Different assurance categories"', () => {
    const { container } = render(<ComplianceAssurance />);
    expect(container.textContent).not.toMatch(/Different assurance categories/i);
  });
});

// ─── 12. Closing text renders ────────────────────────────────────────────────
describe('Closing text renders', () => {
  it('renders "The assurance claim should never be stronger than the evidence behind it."', () => {
    render(<ComplianceAssurance />);
    expect(
      screen.getByText('The assurance claim should never be stronger than the evidence behind it.')
    ).toBeInTheDocument();
  });
});

// ─── 13. Reduced-motion: all five state labels visible ───────────────────────
describe('Reduced motion — all five state labels visible', () => {
  beforeEach(() => {
    mockMatchMedia(true);
  });

  it('all five state labels are present in the DOM', () => {
    render(<ComplianceAssurance />);
    expect(screen.getByText('Implemented control')).toBeInTheDocument();
    expect(screen.getByText('Evidence')).toBeInTheDocument();
    expect(screen.getByText('Framework mapping')).toBeInTheDocument();
    expect(screen.getByText('Independent assurance')).toBeInTheDocument();
    expect(screen.getByText('Public claim')).toBeInTheDocument();
  });
});

// ─── 14. Supporting line renders ─────────────────────────────────────────────
describe('Supporting status line renders', () => {
  it('renders "It is not a substitute for independent compliance assessment or certification."', () => {
    render(<ComplianceAssurance />);
    expect(
      screen.getByText(/It is not a substitute for independent compliance assessment or certification\./)
    ).toBeInTheDocument();
  });
});
