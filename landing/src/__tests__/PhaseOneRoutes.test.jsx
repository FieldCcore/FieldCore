/**
 * Phase 1 Enterprise Buyer Foundation — route tests.
 *
 * Covers:
 *  - /pricing (Commercial model) renders correct content, no legacy pricing copy
 *  - /platform renders without throwing
 *  - /implementation renders without throwing
 *  - /about renders correct content, noindex removed
 *  - /solutions hub renders 4 sector links
 *  - /solutions/banking-wealth illustrative case content
 *  - /solutions/healthcare illustrative case content
 *  - /solutions/legal-corporate illustrative case content
 *  - /solutions/critical-operations renders content
 *  - Sitemap includes all new routes
 *  - Footer has 4 columns and all tested links
 *  - Nav: Platform links to /platform, Solutions opens dropdown
 *  - No instruction-text leaks across new pages
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom';

import PricingPage       from '@/app/pricing/page.jsx';
import PlatformPage      from '@/app/platform/page.jsx';
import ImplementationPage from '@/app/implementation/page.jsx';
import AboutPage         from '@/app/about/page.jsx';
import SolutionsPage     from '@/app/solutions/page.jsx';
import BankingWealthPage from '@/app/solutions/banking-wealth/page.jsx';
import HealthcarePage    from '@/app/solutions/healthcare/page.jsx';
import LegalCorporatePage from '@/app/solutions/legal-corporate/page.jsx';
import CriticalOpsPage   from '@/app/solutions/critical-operations/page.jsx';
import Footer            from '@/components/Footer';
import Nav               from '@/components/Nav';
import sitemap           from '@/app/sitemap.js';

// ── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className, style, onClick, ...rest }) => (
    <a href={href} className={className} style={style} onClick={onClick} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter:      vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() })),
  usePathname:    vi.fn(() => '/'),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

beforeEach(() => {
  window.IntersectionObserver = vi.fn(() => ({
    observe: vi.fn(),
    disconnect: vi.fn(),
  }));
  window.matchMedia = vi.fn(() => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

afterEach(() => {
  vi.clearAllMocks();
});

// ── /pricing — Commercial model ───────────────────────────────────────────────

describe('/pricing — Commercial model page', () => {
  it('renders without throwing', () => {
    expect(() => render(<PricingPage />)).not.toThrow();
  });

  it('renders the Commercial model eyebrow', () => {
    const { container } = render(<PricingPage />);
    expect(container.textContent).toContain('Commercial model');
  });

  it('renders the primary CTA linking to /contact', () => {
    const { container } = render(<PricingPage />);
    const links = Array.from(container.querySelectorAll('a'));
    const ctaLinks = links.filter(a =>
      /discuss your authorization use case/i.test(a.textContent) &&
      a.getAttribute('href') === '/contact'
    );
    expect(ctaLinks.length).toBeGreaterThan(0);
  });

  it('renders no legacy field-service pricing tiers', () => {
    const { container } = render(<PricingPage />);
    const text = container.textContent;
    expect(text).not.toContain('$49');
    expect(text).not.toContain('$99');
    expect(text).not.toContain('$199');
    expect(text).not.toContain('Solo');
    expect(text).not.toContain('MOST POPULAR');
    expect(text).not.toContain('Start free trial');
    expect(text).not.toContain('No per-user fees');
  });

  it('renders no legacy field-service copy', () => {
    const { container } = render(<PricingPage />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/scheduling|dispatch|mobile detailer|hvac|plumber/);
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<PricingPage />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
  });
});

// ── /platform ─────────────────────────────────────────────────────────────────

describe('/platform — Platform page', () => {
  it('renders without throwing', () => {
    expect(() => render(<PlatformPage />)).not.toThrow();
  });

  it('renders the Platform eyebrow', () => {
    const { container } = render(<PlatformPage />);
    expect(container.textContent).toContain('Platform');
  });

  it('renders the primary CTA linking to /contact', () => {
    const { container } = render(<PlatformPage />);
    const links = Array.from(container.querySelectorAll('a'));
    const ctaLinks = links.filter(a =>
      /discuss your authorization use case/i.test(a.textContent) &&
      a.getAttribute('href') === '/contact'
    );
    expect(ctaLinks.length).toBeGreaterThan(0);
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<PlatformPage />);
    const text = container.textContent;
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
  });
});

// ── /implementation ───────────────────────────────────────────────────────────

describe('/implementation — Implementation page', () => {
  it('renders without throwing', () => {
    expect(() => render(<ImplementationPage />)).not.toThrow();
  });

  it('renders the Implementation eyebrow', () => {
    const { container } = render(<ImplementationPage />);
    expect(container.textContent).toContain('Implementation');
  });

  it('renders the primary CTA linking to /contact', () => {
    const { container } = render(<ImplementationPage />);
    const links = Array.from(container.querySelectorAll('a'));
    const ctaLinks = links.filter(a =>
      /discuss your authorization use case/i.test(a.textContent) &&
      a.getAttribute('href') === '/contact'
    );
    expect(ctaLinks.length).toBeGreaterThan(0);
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<ImplementationPage />);
    const text = container.textContent;
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
  });
});

// ── /about ────────────────────────────────────────────────────────────────────

describe('/about — About page', () => {
  it('renders without throwing', () => {
    expect(() => render(<AboutPage />)).not.toThrow();
  });

  it('renders the About eyebrow', () => {
    const { container } = render(<AboutPage />);
    expect(container.textContent).toContain('About');
  });

  it('does not render LegacyRetired retirement message', () => {
    const { container } = render(<AboutPage />);
    expect(container.textContent).not.toContain(
      'This page is no longer part of the current FieldCore product experience.'
    );
  });

  it('renders the primary CTA linking to /contact', () => {
    const { container } = render(<AboutPage />);
    const links = Array.from(container.querySelectorAll('a'));
    const ctaLinks = links.filter(a =>
      /discuss your authorization use case/i.test(a.textContent) &&
      a.getAttribute('href') === '/contact'
    );
    expect(ctaLinks.length).toBeGreaterThan(0);
  });

  it('renders no legacy field-service copy', () => {
    const { container } = render(<AboutPage />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/field.service|technician|scheduling|dispatch|mobile detailer|hvac/i);
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<AboutPage />);
    const text = container.textContent;
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
    expect(text).not.toContain('HARD RULES');
  });
});

// ── /solutions hub ────────────────────────────────────────────────────────────

describe('/solutions — Solutions hub', () => {
  it('renders without throwing', () => {
    expect(() => render(<SolutionsPage />)).not.toThrow();
  });

  it('renders the Solutions eyebrow', () => {
    const { container } = render(<SolutionsPage />);
    expect(container.textContent).toContain('Solutions');
  });

  it('renders a link to /solutions/banking-wealth', () => {
    const { container } = render(<SolutionsPage />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/solutions/banking-wealth')).toBe(true);
  });

  it('renders a link to /solutions/healthcare', () => {
    const { container } = render(<SolutionsPage />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/solutions/healthcare')).toBe(true);
  });

  it('renders a link to /solutions/legal-corporate', () => {
    const { container } = render(<SolutionsPage />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/solutions/legal-corporate')).toBe(true);
  });

  it('renders a link to /solutions/critical-operations', () => {
    const { container } = render(<SolutionsPage />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/solutions/critical-operations')).toBe(true);
  });

  it('renders the primary CTA linking to /contact', () => {
    const { container } = render(<SolutionsPage />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a =>
      /discuss your authorization use case/i.test(a.textContent) &&
      a.getAttribute('href') === '/contact'
    )).toBe(true);
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<SolutionsPage />);
    const text = container.textContent;
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
  });
});

// ── /solutions/banking-wealth ─────────────────────────────────────────────────

describe('/solutions/banking-wealth', () => {
  it('renders without throwing', () => {
    expect(() => render(<BankingWealthPage />)).not.toThrow();
  });

  it('renders the Banking & Wealth eyebrow', () => {
    const { container } = render(<BankingWealthPage />);
    expect(container.textContent).toContain('Banking');
  });

  it('renders the illustrative case actor Sarah Mitchell', () => {
    const { container } = render(<BankingWealthPage />);
    expect(container.textContent).toContain('Sarah Mitchell');
  });

  it('renders Morrison Family Trust in the illustrative case', () => {
    const { container } = render(<BankingWealthPage />);
    expect(container.textContent).toContain('Morrison Family Trust');
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<BankingWealthPage />);
    const text = container.textContent;
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
  });
});

// ── /solutions/healthcare ─────────────────────────────────────────────────────

describe('/solutions/healthcare', () => {
  it('renders without throwing', () => {
    expect(() => render(<HealthcarePage />)).not.toThrow();
  });

  it('renders the Healthcare eyebrow', () => {
    const { container } = render(<HealthcarePage />);
    expect(container.textContent).toContain('Healthcare');
  });

  it('renders the illustrative case actor David Sato', () => {
    const { container } = render(<HealthcarePage />);
    expect(container.textContent).toContain('David Sato');
  });

  it('renders Eleanor Sato in the illustrative case', () => {
    const { container } = render(<HealthcarePage />);
    expect(container.textContent).toContain('Eleanor Sato');
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<HealthcarePage />);
    const text = container.textContent;
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
  });
});

// ── /solutions/legal-corporate ────────────────────────────────────────────────

describe('/solutions/legal-corporate', () => {
  it('renders without throwing', () => {
    expect(() => render(<LegalCorporatePage />)).not.toThrow();
  });

  it('renders the Legal & Corporate eyebrow', () => {
    const { container } = render(<LegalCorporatePage />);
    expect(container.textContent).toContain('Legal');
  });

  it('renders the Corporate Authorization Resolution', () => {
    const { container } = render(<LegalCorporatePage />);
    expect(container.textContent).toContain('Corporate Authorization Resolution');
  });

  it('renders the Enterprise Procurement Policy', () => {
    const { container } = render(<LegalCorporatePage />);
    expect(container.textContent).toContain('Enterprise Procurement Policy');
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<LegalCorporatePage />);
    const text = container.textContent;
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
  });
});

// ── /solutions/critical-operations ───────────────────────────────────────────

describe('/solutions/critical-operations', () => {
  it('renders without throwing', () => {
    expect(() => render(<CriticalOpsPage />)).not.toThrow();
  });

  it('renders the Critical Operations eyebrow', () => {
    const { container } = render(<CriticalOpsPage />);
    expect(container.textContent).toContain('Critical Operations');
  });

  it('renders the primary CTA linking to /contact', () => {
    const { container } = render(<CriticalOpsPage />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a =>
      /discuss your authorization use case/i.test(a.textContent) &&
      a.getAttribute('href') === '/contact'
    )).toBe(true);
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<CriticalOpsPage />);
    const text = container.textContent;
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
  });
});

// ── Sitemap ───────────────────────────────────────────────────────────────────

describe('Sitemap — new routes included', () => {
  function getUrls() {
    return sitemap().map(e => e.url);
  }

  it('includes /platform', () => {
    expect(getUrls().some(u => u.endsWith('/platform'))).toBe(true);
  });

  it('includes /solutions', () => {
    expect(getUrls().some(u => u.endsWith('/solutions'))).toBe(true);
  });

  it('includes /solutions/banking-wealth', () => {
    expect(getUrls().some(u => u.endsWith('/solutions/banking-wealth'))).toBe(true);
  });

  it('includes /solutions/healthcare', () => {
    expect(getUrls().some(u => u.endsWith('/solutions/healthcare'))).toBe(true);
  });

  it('includes /solutions/legal-corporate', () => {
    expect(getUrls().some(u => u.endsWith('/solutions/legal-corporate'))).toBe(true);
  });

  it('includes /solutions/critical-operations', () => {
    expect(getUrls().some(u => u.endsWith('/solutions/critical-operations'))).toBe(true);
  });

  it('includes /implementation', () => {
    expect(getUrls().some(u => u.endsWith('/implementation'))).toBe(true);
  });

  it('includes /pricing', () => {
    expect(getUrls().some(u => u.endsWith('/pricing'))).toBe(true);
  });

  it('includes /about', () => {
    expect(getUrls().some(u => u.endsWith('/about'))).toBe(true);
  });

  it('does not include /login', () => {
    expect(getUrls().every(u => !u.endsWith('/login'))).toBe(true);
  });
});

// ── Footer — 4-column structure ───────────────────────────────────────────────

describe('Footer — 4-column structure', () => {
  it('renders 4 footer columns', () => {
    const { container } = render(<Footer />);
    expect(container.querySelectorAll('.footer-col').length).toBe(4);
  });

  it('Platform column links to /platform', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/platform')).toBe(true);
  });

  it('Platform column links to /implementation', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/implementation')).toBe(true);
  });

  it('Platform column links to /pricing (Commercial model)', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/pricing')).toBe(true);
  });

  it('Solutions column links to all 4 sector routes', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/solutions/banking-wealth')).toBe(true);
    expect(links.some(a => a.getAttribute('href') === '/solutions/healthcare')).toBe(true);
    expect(links.some(a => a.getAttribute('href') === '/solutions/legal-corporate')).toBe(true);
    expect(links.some(a => a.getAttribute('href') === '/solutions/critical-operations')).toBe(true);
  });

  it('Company column links to /about', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/about')).toBe(true);
  });

  it('still links to /#how-it-works', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/#how-it-works')).toBe(true);
  });

  it('still links to /#enterprise', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/#enterprise')).toBe(true);
  });

  it('renders no /#commercial-model link', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/#commercial-model')).toBe(true);
  });

  it('Trust & Legal column links to /trust', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/trust')).toBe(true);
  });

  it('Trust & Legal column links to /ai-data-use', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/ai-data-use')).toBe(true);
  });

  it('Trust & Legal column links to /acceptable-use', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/acceptable-use')).toBe(true);
  });

  it('Trust & Legal column links to /security-reporting', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/security-reporting')).toBe(true);
  });

  it('Trust & Legal column title reads "Trust & Legal"', () => {
    const { container } = render(<Footer />);
    const cols = Array.from(container.querySelectorAll('.footer-col'));
    expect(cols.some(c => c.textContent.includes('Trust') && c.textContent.includes('Legal'))).toBe(true);
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<Footer />);
    const text = container.textContent;
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
    expect(text).not.toContain('HARD RULES');
  });
});

// ── Nav — Platform and Solutions updates ──────────────────────────────────────

describe('Nav — Phase 1 updates', () => {
  it('Platform nav item links directly to /platform', () => {
    const { container } = render(<Nav />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a =>
      a.textContent.trim() === 'Platform' &&
      a.getAttribute('href') === '/platform'
    )).toBe(true);
  });

  it('nav does not link to /#use-cases', () => {
    const { container } = render(<Nav />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/#use-cases')).toBe(true);
  });

  it('Solutions dropdown contains Banking & Wealth when open', () => {
    render(<Nav />);
    const solutionsBtn = screen.getByRole('button', { name: /solutions/i });
    fireEvent.click(solutionsBtn);
    const links = screen.getAllByRole('menuitem');
    expect(links.some(a => a.getAttribute('href') === '/solutions/banking-wealth')).toBe(true);
  });

  it('Solutions dropdown contains Healthcare when open', () => {
    render(<Nav />);
    const solutionsBtn = screen.getByRole('button', { name: /solutions/i });
    fireEvent.click(solutionsBtn);
    const links = screen.getAllByRole('menuitem');
    expect(links.some(a => a.getAttribute('href') === '/solutions/healthcare')).toBe(true);
  });

  it('Solutions dropdown contains Legal & Corporate when open', () => {
    render(<Nav />);
    const solutionsBtn = screen.getByRole('button', { name: /solutions/i });
    fireEvent.click(solutionsBtn);
    const links = screen.getAllByRole('menuitem');
    expect(links.some(a => a.getAttribute('href') === '/solutions/legal-corporate')).toBe(true);
  });

  it('Solutions dropdown contains Critical Operations when open', () => {
    render(<Nav />);
    const solutionsBtn = screen.getByRole('button', { name: /solutions/i });
    fireEvent.click(solutionsBtn);
    const links = screen.getAllByRole('menuitem');
    expect(links.some(a => a.getAttribute('href') === '/solutions/critical-operations')).toBe(true);
  });

  it('nav still renders five expected labels', () => {
    render(<Nav />);
    expect(screen.getAllByText('Platform').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Solutions').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Developers').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Security & Trust/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Resources').length).toBeGreaterThan(0);
  });

  it('nav CTA still reads "Discuss your authorization use case" linking to /contact', () => {
    render(<Nav />);
    const links = screen.getAllByRole('link', { name: /discuss your authorization use case/i });
    expect(links.length).toBeGreaterThan(0);
    expect(links[0]).toHaveAttribute('href', '/contact');
  });
});
