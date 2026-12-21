/**
 * Homepage tests.
 *
 * Covers:
 *  - All 8 sections render (WhyFieldCore, How, Platform, WhereItApplies,
 *    SecurityTeaser, EnterpriseAdoption, FAQ preview, FinalCTA)
 *  - Hero secondary CTA → #how-it-works (not #deepdive)
 *  - Platform deep link → /developers
 *  - SecurityTeaser deep link → /security-trust
 *  - FAQ preview shows exactly 4 entries, links to /faq
 *  - EnterpriseAdoption CTA → /contact
 *  - Nav #enterprise link (not #commercial-model)
 *  - Footer has Developers + Security & Trust + #enterprise links
 *  - No prohibited content (field-service, instruction leaks, prohibited claims)
 *  - No FieldCore decides/determines
 *  - Sitemap includes all public routes
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom';
import sitemap from '@/app/sitemap.js';

// ── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className, ...rest }) => (
    <a href={href} className={className} {...rest}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/'),
  useRouter:   vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

beforeEach(() => {
  window.IntersectionObserver = vi.fn().mockImplementation(() => ({
    observe:     vi.fn(),
    unobserve:   vi.fn(),
    disconnect:  vi.fn(),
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

// ── Imports for page components ───────────────────────────────────────────────

import Hero            from '@/components/Hero';
import WhyFieldCore    from '@/components/WhyFieldCore';
import How             from '@/components/How';
import Platform        from '@/components/Platform';
import WhereItApplies  from '@/components/WhereItApplies';
import SecurityTeaser  from '@/components/SecurityTeaser';
import EnterpriseAdoption from '@/components/EnterpriseAdoption';
import FAQ             from '@/components/FAQ';
import FinalCTA        from '@/components/FinalCTA';
import Footer          from '@/components/Footer';
import Nav             from '@/components/Nav';

function HomePage() {
  return (
    <>
      <Nav />
      <Hero />
      <WhyFieldCore />
      <How />
      <Platform />
      <WhereItApplies />
      <SecurityTeaser />
      <EnterpriseAdoption />
      <FAQ />
      <FinalCTA />
      <Footer />
    </>
  );
}

// ── Sections present ──────────────────────────────────────────────────────────

describe('Homepage — sections present', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('renders Hero h1', () => {
    render(<HomePage />);
    expect(document.body.textContent).toMatch(/Know who is authorized/i);
  });

  it('renders WhyFieldCore section', () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector('#why-fieldcore')).toBeInTheDocument();
    expect(container.textContent).toContain('Why FieldCore exists');
    expect(container.textContent).toContain('Identity tells you who someone is.');
    expect(container.textContent).toContain('Authorization tells you what they may do.');
    expect(container.textContent).toContain('Critical authority still lives in documents, systems, and institutional knowledge.');
    expect(container.textContent).toContain('A document is not an enforceable authorization model.');
    expect(container.textContent).toContain('FieldCore does not replace identity systems.');
    expect(container.textContent).toContain('It answers the authorization question they do not.');
  });

  it('renders How section with tagline', () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector('#how-it-works')).toBeInTheDocument();
    expect(container.textContent).toContain('From authority evidence to an explainable decision.');
    expect(container.textContent).toContain('AI reads. Humans verify. Rules evaluate.');
  });

  it('renders Platform section with /developers deep link', () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector('#platform')).toBeInTheDocument();
    expect(container.textContent).toContain('Five surfaces. One controlled authorization path.');
    const devLink = container.querySelector('a[href="/developers"]');
    expect(devLink).toBeInTheDocument();
  });

  it('renders WhereItApplies section', () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector('#use-cases')).toBeInTheDocument();
    expect(container.textContent).toContain('Where it applies');
    expect(container.textContent).toContain('Different institutions.');
    expect(container.textContent).toContain('The same authorization question.');
  });

  it('renders WhereItApplies industry tabs', () => {
    const { container } = render(<HomePage />);
    const text = container.textContent;
    expect(text).toContain('Banking & wealth');
    expect(text).toContain('Healthcare');
    expect(text).toContain('Legal & corporate');
    expect(text).toContain('Critical operations');
  });

  it('renders WhereItApplies outcome cards', () => {
    const { container } = render(<HomePage />);
    const text = container.textContent;
    expect(text).toContain('Explainable decisions');
    expect(text).toContain('Consistent evaluation');
    expect(text).toContain('Institutional control');
    expect(text).toContain('Preserved decision history');
  });

  it('renders SecurityTeaser section with /security-trust link', () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector('#security')).toBeInTheDocument();
    expect(container.textContent).toContain('Authorization is a security boundary.');
    expect(container.textContent).toContain('Institution boundary');
    expect(container.textContent).toContain('Human verification boundary');
    expect(container.textContent).toContain('Execution boundary');
    const stLink = container.querySelector('a[href="/security-trust"]');
    expect(stLink).toBeInTheDocument();
  });

  it('renders EnterpriseAdoption section', () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector('#enterprise')).toBeInTheDocument();
    expect(container.textContent).toContain('Enterprise adoption');
    expect(container.textContent).toContain('Start with one authorization boundary.');
    expect(container.textContent).toContain('Expand from there.');
  });

  it('renders EnterpriseAdoption commercial model', () => {
    const { container } = render(<HomePage />);
    const text = container.textContent;
    expect(text).toContain('Commercial model');
    expect(text).toContain('Pricing follows the authorization problem. Not the number of seats.');
  });

  it('renders FAQ preview with exactly 4 entries', () => {
    render(<HomePage />);
    const buttons = screen.getAllByRole('button', { name: /What is FieldCore|How is FieldCore different|Does FieldCore replace|Where does AI participate/i });
    expect(buttons.length).toBe(4);
  });

  it('renders FAQ section id #faq', () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector('#faq')).toBeInTheDocument();
  });

  it('renders FinalCTA section', () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector('#final-cta')).toBeInTheDocument();
  });
});

// ── Hero secondary CTA ────────────────────────────────────────────────────────

describe('Homepage — Hero secondary CTA', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('secondary CTA links to #how-it-works (not #deepdive)', () => {
    const { container } = render(<Hero />);
    const link = container.querySelector('a[href="#how-it-works"].ph-cta-secondary');
    expect(link).toBeInTheDocument();
    expect(container.querySelector('a[href="#deepdive"]')).not.toBeInTheDocument();
  });
});

// ── Nav ───────────────────────────────────────────────────────────────────────

describe('Homepage — Nav', () => {
  it('nav Platform item links to /platform and no link targets /#commercial-model', () => {
    const { container } = render(<Nav />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a =>
      a.textContent.trim() === 'Platform' &&
      a.getAttribute('href') === '/platform'
    )).toBe(true);
    expect(links.every(a => a.getAttribute('href') !== '/#commercial-model')).toBe(true);
  });

  it('nav CTA reads "Discuss your authorization use case"', () => {
    const { container } = render(<Nav />);
    expect(container.textContent).toContain('Discuss your authorization use case');
  });
});

// ── Footer ────────────────────────────────────────────────────────────────────

describe('Homepage — Footer', () => {
  it('footer links to /#enterprise (not /#commercial-model)', () => {
    const { container } = render(<Footer />);
    expect(container.querySelector('a[href="/#enterprise"]')).toBeInTheDocument();
    expect(container.querySelector('a[href="/#commercial-model"]')).not.toBeInTheDocument();
  });

  it('footer has Developers link', () => {
    const { container } = render(<Footer />);
    expect(container.querySelector('a[href="/developers"]')).toBeInTheDocument();
  });

  it('footer has Security & Trust link', () => {
    const { container } = render(<Footer />);
    expect(container.querySelector('a[href="/security-trust"]')).toBeInTheDocument();
  });

  it('footer renders authorization category statement', () => {
    const { container } = render(<Footer />);
    expect(container.textContent).toContain(
      'Authorization infrastructure for consequential institutional actions.'
    );
  });
});

// ── FAQ preview ───────────────────────────────────────────────────────────────

describe('Homepage — FAQ preview', () => {
  it('FAQ preview has a link to /faq', () => {
    const { container } = render(<FAQ />);
    expect(container.querySelector('a[href="/faq"]')).toBeInTheDocument();
  });

  it('FAQ section id is #faq', () => {
    const { container } = render(<FAQ />);
    expect(container.querySelector('#faq')).toBeInTheDocument();
  });

  it('FAQ preview shows faq-01 question text', () => {
    const { container } = render(<FAQ />);
    expect(container.textContent).toContain('What is FieldCore?');
  });

  it('FAQ preview shows faq-04 question text', () => {
    const { container } = render(<FAQ />);
    expect(container.textContent).toContain('Where does AI participate?');
  });

  it('FAQ preview does not show faq-05 question text', () => {
    const { container } = render(<FAQ />);
    expect(container.textContent).not.toContain('What types of authority');
  });
});

// ── EnterpriseAdoption CTA ────────────────────────────────────────────────────

describe('Homepage — EnterpriseAdoption CTA', () => {
  it('primary CTA links to /contact', () => {
    const { container } = render(<EnterpriseAdoption />);
    const links = container.querySelectorAll('a[href="/contact"]');
    expect(links.length).toBeGreaterThanOrEqual(1);
  });
});

// ── No prohibited content ─────────────────────────────────────────────────────

describe('Homepage — no prohibited content', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('renders no old field-service language', () => {
    render(<HomePage />);
    const text = document.body.textContent.toLowerCase();
    expect(text).not.toMatch(/technician|dispatch|scheduling|invoic|field service management/i);
  });

  it('renders no instruction-text leaks', () => {
    render(<HomePage />);
    const text = document.body.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('Part 3');
    expect(text).not.toContain('this prompt');
    expect(text).not.toContain('source of truth');
  });

  it('does not use "FieldCore decides" or "FieldCore determines"', () => {
    render(<HomePage />);
    const text = document.body.textContent;
    expect(text).not.toMatch(/FieldCore decides|FieldCore determines/i);
  });

  it('renders no REST API / GraphQL API claim', () => {
    render(<HomePage />);
    expect(document.body.textContent).not.toMatch(/REST API|GraphQL API|API endpoint/i);
  });

  it('renders no SOC 2 / ISO certified / HIPAA compliant claim', () => {
    render(<HomePage />);
    const text = document.body.textContent;
    expect(text).not.toMatch(/SOC.?2.*(certified|compliant)/i);
    expect(text).not.toMatch(/ISO.*certified/i);
    expect(text).not.toMatch(/HIPAA.*(compliant|certified)/i);
    expect(text).not.toMatch(/FedRAMP/i);
  });

  it('renders no self-service credential or API key claim', () => {
    render(<HomePage />);
    expect(document.body.textContent).not.toMatch(/self.service credentials|generate.*key|API key/i);
  });

  it('renders no #deepdive anchor link (secondary CTA updated)', () => {
    render(<HomePage />);
    expect(document.body.innerHTML).not.toContain('href="#deepdive"');
  });

  it('renders no /#commercial-model link (updated to /#enterprise)', () => {
    render(<HomePage />);
    expect(document.body.innerHTML).not.toContain('href="/#commercial-model"');
  });
});

// ── Old sections absent ───────────────────────────────────────────────────────

describe('Homepage — removed sections not present', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('Roles section is not on the homepage', () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector('#roles')).not.toBeInTheDocument();
  });

  it('DecisionHistory section is not on the homepage', () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector('#decision-history')).not.toBeInTheDocument();
  });

  it('EvaluationInterface section is not on the homepage', () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector('#developers')).not.toBeInTheDocument();
  });

  it('ComplianceAssurance section is not on the homepage', () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector('#compliance-assurance')).not.toBeInTheDocument();
  });
});

// ── Sitemap ───────────────────────────────────────────────────────────────────

describe('Sitemap', () => {
  it('includes / in the sitemap', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.some(u => u.endsWith('getfieldcore.com/'))).toBe(true);
  });

  it('includes /developers in the sitemap', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.some(u => u.endsWith('/developers'))).toBe(true);
  });

  it('includes /security-trust in the sitemap', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.some(u => u.endsWith('/security-trust'))).toBe(true);
  });

  it('includes /faq in the sitemap', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.some(u => u.endsWith('/faq'))).toBe(true);
  });

  it('includes /contact in the sitemap', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.some(u => u.endsWith('/contact'))).toBe(true);
  });
});
