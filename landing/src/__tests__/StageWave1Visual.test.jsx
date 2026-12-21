/**
 * Stage 4 Wave 1 — Global Visual System tests.
 *
 * Covers:
 *  - Homepage renders without crash
 *  - Key homepage section headings are present and non-empty
 *  - Nav renders and has correct structure
 *  - Footer renders and has correct column hierarchy
 *  - No instruction text leaks on any Wave 1 surface
 *  - No field-service legacy language on homepage sections
 */
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom';

// ── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className, style, role, 'aria-label': ariaLabel }) => (
    <a href={href} className={className} style={style} role={role} aria-label={ariaLabel}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/'),
  useRouter:   vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

beforeEach(() => {
  window.IntersectionObserver = vi.fn().mockImplementation(() => ({
    observe:    vi.fn(),
    unobserve:  vi.fn(),
    disconnect: vi.fn(),
  }));
  window.matchMedia = vi.fn().mockImplementation(query => ({
    matches: false,
    media:   query,
    onchange: null,
    addListener:    vi.fn(),
    removeListener: vi.fn(),
    addEventListener:    vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
});

afterEach(() => {
  vi.clearAllMocks();
});

// ── Imports ───────────────────────────────────────────────────────────────────

import Nav              from '@/components/Nav';
import Footer           from '@/components/Footer';
import WhyFieldCore     from '@/components/WhyFieldCore';
import SecurityTeaser   from '@/components/SecurityTeaser';
import EnterpriseAdoption from '@/components/EnterpriseAdoption';
import FinalCTA         from '@/components/FinalCTA';

// ── Nav ───────────────────────────────────────────────────────────────────────

describe('Wave 1 — Nav', () => {
  it('renders the FieldCore wordmark', () => {
    const { container } = render(<Nav />);
    expect(container.textContent).toContain('FIELDCORE');
  });

  it('has a primary CTA linking to /contact', () => {
    const { container } = render(<Nav />);
    const cta = container.querySelector('a[href="/contact"]');
    expect(cta).toBeInTheDocument();
  });

  it('renders all 5 top-level nav items', () => {
    const { container } = render(<Nav />);
    const text = container.textContent;
    expect(text).toContain('Platform');
    expect(text).toContain('Solutions');
    expect(text).toContain('Developers');
    expect(text).toContain('Security & Trust');
    expect(text).toContain('Resources');
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<Nav />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('WAVE 1');
  });
});

// ── Footer ────────────────────────────────────────────────────────────────────

describe('Wave 1 — Footer', () => {
  it('renders the brand name', () => {
    const { container } = render(<Footer />);
    expect(container.textContent).toContain('FIELDCORE');
  });

  it('renders the brand statement', () => {
    const { container } = render(<Footer />);
    expect(container.textContent).toContain('Authorization infrastructure');
  });

  it('has four navigation columns: Platform, Solutions, Company, Trust & Legal', () => {
    const { container } = render(<Footer />);
    const text = container.textContent;
    expect(text).toContain('Platform');
    expect(text).toContain('Solutions');
    expect(text).toContain('Company');
    expect(text).toContain('Trust');
  });

  it('renders the copyright line', () => {
    const { container } = render(<Footer />);
    expect(container.textContent).toContain('FieldCore Inc.');
  });

  it('has Privacy Policy link and no Terms link (unpublished)', () => {
    const { container } = render(<Footer />);
    const privacyLink = container.querySelector('a[href="/privacy"]');
    const termsLink   = container.querySelector('a[href="/terms"]');
    expect(privacyLink).toBeInTheDocument();
    expect(termsLink).not.toBeInTheDocument();
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<Footer />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('WAVE 1');
  });
});

// ── WhyFieldCore section ──────────────────────────────────────────────────────

describe('Wave 1 — WhyFieldCore section', () => {
  it('renders the section heading', () => {
    const { container } = render(<WhyFieldCore />);
    expect(container.textContent).toContain('Identity tells you who someone is');
  });

  it('renders the eyebrow label', () => {
    const { container } = render(<WhyFieldCore />);
    expect(container.textContent).toContain('Why FieldCore exists');
  });

  it('renders the authorization distinction', () => {
    const { container } = render(<WhyFieldCore />);
    const text = container.textContent;
    expect(text).toContain('Identity answers');
    expect(text).toContain('FieldCore answers');
  });

  it('renders no field-service legacy language', () => {
    const { container } = render(<WhyFieldCore />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/technician|dispatch|scheduling|field service management/i);
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<WhyFieldCore />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('WAVE 1');
  });
});

// ── SecurityTeaser section ────────────────────────────────────────────────────

describe('Wave 1 — SecurityTeaser section', () => {
  it('renders the section heading', () => {
    const { container } = render(<SecurityTeaser />);
    expect(container.textContent).toContain('Authorization is a security boundary');
  });

  it('renders the three boundaries', () => {
    const { container } = render(<SecurityTeaser />);
    const text = container.textContent;
    expect(text).toContain('Institution boundary');
    expect(text).toContain('Human verification boundary');
    expect(text).toContain('Execution boundary');
  });

  it('links to /security-trust', () => {
    const { container } = render(<SecurityTeaser />);
    const link = container.querySelector('a[href="/security-trust"]');
    expect(link).toBeInTheDocument();
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<SecurityTeaser />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('WAVE 1');
  });
});

// ── EnterpriseAdoption section ────────────────────────────────────────────────

describe('Wave 1 — EnterpriseAdoption section', () => {
  it('renders the section heading', () => {
    const { container } = render(<EnterpriseAdoption />);
    const h2 = container.querySelector('h2');
    expect(h2).toBeInTheDocument();
    expect(h2.textContent.length).toBeGreaterThan(0);
  });

  it('renders no field-service legacy language', () => {
    const { container } = render(<EnterpriseAdoption />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/technician|dispatch|scheduling|field service management/i);
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<EnterpriseAdoption />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('WAVE 1');
  });
});

// ── FinalCTA section ──────────────────────────────────────────────────────────

describe('Wave 1 — FinalCTA section', () => {
  it('renders the authorization headline lines', () => {
    const { container } = render(<FinalCTA />);
    const text = container.textContent;
    expect(text).toContain('Make authorization explicit');
    expect(text).toContain('Before the action happens');
  });

  it('has a primary CTA linking to /contact', () => {
    const { container } = render(<FinalCTA />);
    const cta = container.querySelector('a[href="/contact"]');
    expect(cta).toBeInTheDocument();
  });

  it('renders the closing identity/authorization distinction', () => {
    const { container } = render(<FinalCTA />);
    const text = container.textContent;
    expect(text).toContain('Identity establishes who someone is');
    expect(text).toContain('FieldCore evaluates whether they are authorized to act');
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<FinalCTA />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('WAVE 1');
  });
});
