/**
 * NavPerformanceAudit — Navigation responsiveness regression tests.
 *
 * Covers (Part 7 of the Site-Wide Navigation Responsiveness + Performance Audit):
 *  1. FinalCTA CTAs present in DOM immediately — not gated by animation state
 *  2. FinalCTA destination correctness (route and same-page anchors)
 *  3. Nav mobile menu opens on first hamburger click
 *  4. Nav mobile menu links carry real destinations (no placeholder hrefs)
 *  5. Nav mobile menu: clicking a link closes the menu
 *  6. Nav mobile menu: no sign-in / login routes
 *  7. Nav mobile dropdown sub-items have real hrefs when expanded
 *  8. Nav desktop: dropdown items have real destinations
 *  9. Nav desktop: no placeholder links in any rendered state
 * 10. No instruction-text leaks in FinalCTA or Nav
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom';

// ── Mocks ─────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className, style, onClick, ...rest }) => (
    <a href={href} className={className} style={style} onClick={onClick} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock('next/navigation', () => ({
  usePathname:     vi.fn(() => '/'),
  useRouter:       vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

beforeEach(() => {
  window.IntersectionObserver = vi.fn().mockImplementation(cb => ({
    callback: cb, observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn(),
  }));
  window.matchMedia = vi.fn().mockImplementation(query => ({
    matches: false, media: query, onchange: null,
    addListener: vi.fn(), removeListener: vi.fn(),
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  window.scrollTo = vi.fn();
});

afterEach(() => {
  vi.clearAllMocks();
});

// ── Imports ───────────────────────────────────────────────────────────────────

import FinalCTA from '@/components/FinalCTA';
import Nav      from '@/components/Nav';

// ── FinalCTA: CTA availability without waiting for animation ──────────────────
//
// Regression for: opacity:0 on .fin-ctas and .fin-cta-text left CTAs
// invisible until IO fired (1350–1600 ms delay). Fix: removed opacity:0
// from both selectors so CTAs are always visible in CSS.

describe('FinalCTA — CTAs present before animation fires', () => {
  it('fin-ctas role=group container renders immediately', () => {
    const { container } = render(<FinalCTA />);
    expect(container.querySelector('[role="group"][aria-label="Next steps"]')).toBeInTheDocument();
  });

  it('primary CTA (href=/contact) is in the DOM before any IO fires', () => {
    render(<FinalCTA />);
    const link = screen.getByRole('link', { name: /discuss your authorization use case/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/contact');
  });

  it('secondary CTA (href=#how-it-works) is in the DOM before any IO fires', () => {
    render(<FinalCTA />);
    const link = screen.getByRole('link', { name: /see how fieldcore works/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '#how-it-works');
  });

  it('fin-ctas div is not conditionally rendered — always in DOM regardless of showPrimary', () => {
    const { container } = render(<FinalCTA />);
    expect(container.querySelector('.fin-ctas')).toBeInTheDocument();
  });

  it('fin-cta-text link is not conditionally rendered — always in DOM regardless of showSecondary', () => {
    const { container } = render(<FinalCTA />);
    expect(container.querySelector('.fin-cta-text')).toBeInTheDocument();
  });
});

describe('FinalCTA — destination correctness', () => {
  it('primary button links to /contact', () => {
    const { container } = render(<FinalCTA />);
    expect(container.querySelector('.btn-sand')).toHaveAttribute('href', '/contact');
  });

  it('secondary link points to the real #how-it-works section', () => {
    const { container } = render(<FinalCTA />);
    expect(container.querySelector('.fin-cta-text')).toHaveAttribute('href', '#how-it-works');
  });

  it('no link in FinalCTA points to /login', () => {
    const { container } = render(<FinalCTA />);
    Array.from(container.querySelectorAll('a')).forEach(a => {
      expect(a.getAttribute('href')).not.toBe('/login');
    });
  });

  it('no link in FinalCTA points to /signup', () => {
    const { container } = render(<FinalCTA />);
    Array.from(container.querySelectorAll('a')).forEach(a => {
      expect(a.getAttribute('href')).not.toBe('/signup');
    });
  });
});

describe('FinalCTA — no instruction-text leaks', () => {
  it('renders no HARD RULES, Do NOT, WAVE, or audit text', () => {
    const { container } = render(<FinalCTA />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('WAVE 1');
    expect(text).not.toContain('Part 7');
    expect(text).not.toContain('audit');
  });
});

// ── Nav mobile menu — first-activation reliability ────────────────────────────
//
// Regression: mobile menu links must navigate on the first click. The menu
// body overflow lock must not leave an orphaned overflow:hidden on the page.

describe('Nav mobile menu — hamburger and first-click', () => {
  it('hamburger button renders with accessible label', () => {
    render(<Nav />);
    expect(screen.getByRole('button', { name: /open menu/i })).toBeInTheDocument();
  });

  it('mobile nav is absent before the hamburger is clicked', () => {
    const { container } = render(<Nav />);
    expect(container.querySelector('#mobile-nav')).not.toBeInTheDocument();
  });

  it('first hamburger click immediately shows the mobile nav', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    expect(container.querySelector('#mobile-nav')).toBeInTheDocument();
  });

  it('mobile nav primary CTA links to /contact', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    const ctas = container.querySelector('.nm-ctas');
    expect(ctas.querySelector('a')).toHaveAttribute('href', '/contact');
  });

  it('Platform direct link in mobile menu has href=/platform', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    expect(container.querySelector('#mobile-nav .nm-direct[href="/platform"]')).toBeInTheDocument();
  });

  it('Developers direct link in mobile menu has href=/developers', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    expect(container.querySelector('#mobile-nav .nm-direct[href="/developers"]')).toBeInTheDocument();
  });

  it('Security & Trust direct link in mobile menu has href=/security-trust', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    expect(container.querySelector('#mobile-nav .nm-direct[href="/security-trust"]')).toBeInTheDocument();
  });

  it('clicking a mobile nav direct link closes the menu', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    expect(container.querySelector('#mobile-nav')).toBeInTheDocument();

    fireEvent.click(container.querySelector('#mobile-nav .nm-direct[href="/platform"]'));
    expect(container.querySelector('#mobile-nav')).not.toBeInTheDocument();
  });

  it('clicking the mobile CTA link closes the menu', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    fireEvent.click(container.querySelector('.nm-ctas a'));
    expect(container.querySelector('#mobile-nav')).not.toBeInTheDocument();
  });

  it('closing hamburger hides mobile nav again', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    expect(container.querySelector('#mobile-nav')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /close menu/i }));
    expect(container.querySelector('#mobile-nav')).not.toBeInTheDocument();
  });

  it('mobile nav contains no href="#" or empty-href links', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    Array.from(container.querySelector('#mobile-nav').querySelectorAll('a')).forEach(a => {
      expect(a.getAttribute('href')).not.toBe('#');
      expect(a.getAttribute('href')).not.toBe('');
    });
  });

  it('mobile nav contains no sign-in or login link', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    const mobileNav = container.querySelector('#mobile-nav');
    expect(mobileNav.textContent).not.toMatch(/\bsign\s*in\b/i);
    Array.from(mobileNav.querySelectorAll('a')).forEach(a => {
      expect(a.getAttribute('href')).not.toBe('/login');
    });
  });
});

describe('Nav mobile menu — dropdown sub-items carry real destinations', () => {
  it('Solutions group expands on click and shows real hrefs', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));

    const mobileNav = container.querySelector('#mobile-nav');
    const solutionsBtn = Array.from(mobileNav.querySelectorAll('.nm-group-btn'))
      .find(btn => btn.textContent.includes('Solutions'));
    expect(solutionsBtn).toBeInTheDocument();
    fireEvent.click(solutionsBtn);

    const items = mobileNav.querySelectorAll('.nm-item');
    expect(items.length).toBeGreaterThan(0);
    items.forEach(item => {
      const href = item.getAttribute('href');
      expect(href).toBeTruthy();
      expect(href).not.toBe('#');
      expect(href).not.toBe('');
      expect(href).not.toContain('javascript:');
    });
  });

  it('Solutions items include banking-wealth, healthcare, legal-corporate, critical-operations', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    const mobileNav = container.querySelector('#mobile-nav');
    const solutionsBtn = Array.from(mobileNav.querySelectorAll('.nm-group-btn'))
      .find(btn => btn.textContent.includes('Solutions'));
    fireEvent.click(solutionsBtn);
    const hrefs = Array.from(mobileNav.querySelectorAll('.nm-item')).map(a => a.getAttribute('href'));
    expect(hrefs).toContain('/solutions/banking-wealth');
    expect(hrefs).toContain('/solutions/healthcare');
    expect(hrefs).toContain('/solutions/legal-corporate');
    expect(hrefs).toContain('/solutions/critical-operations');
  });

  it('Resources group expands and shows /faq and /contact', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    const mobileNav = container.querySelector('#mobile-nav');
    const resourcesBtn = Array.from(mobileNav.querySelectorAll('.nm-group-btn'))
      .find(btn => btn.textContent.includes('Resources'));
    fireEvent.click(resourcesBtn);
    const hrefs = Array.from(mobileNav.querySelectorAll('.nm-item')).map(a => a.getAttribute('href'));
    expect(hrefs).toContain('/faq');
    expect(hrefs).toContain('/contact');
  });
});

// ── Nav desktop — placeholder-link and destination audit ──────────────────────

describe('Nav desktop — no placeholder links in any state', () => {
  it('all initially rendered desktop nav links have real hrefs', () => {
    const { container } = render(<Nav />);
    Array.from(container.querySelectorAll('.nav-links-desktop a')).forEach(a => {
      const href = a.getAttribute('href');
      expect(href).toBeTruthy();
      expect(href).not.toBe('#');
      expect(href).not.toBe('');
      expect(href).not.toContain('javascript:');
    });
  });

  it('Solutions dropdown items all have real hrefs when expanded', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /solutions/i }));
    const dropdown = container.querySelector('.nav-dropdown');
    expect(dropdown).toBeInTheDocument();
    Array.from(dropdown.querySelectorAll('a')).forEach(a => {
      const href = a.getAttribute('href');
      expect(href).toBeTruthy();
      expect(href).not.toBe('#');
    });
  });

  it('Resources dropdown items point to /faq and /contact', () => {
    const { container } = render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: /resources/i }));
    const dropdown = container.querySelector('.nav-dropdown');
    const hrefs = Array.from(dropdown.querySelectorAll('a')).map(a => a.getAttribute('href'));
    expect(hrefs).toContain('/faq');
    expect(hrefs).toContain('/contact');
  });

  it('desktop nav CTA links to /contact', () => {
    const { container } = render(<Nav />);
    const cta = container.querySelector('.nav-ctas a');
    expect(cta).toHaveAttribute('href', '/contact');
  });

  it('desktop nav contains no /login or /signup links', () => {
    const { container } = render(<Nav />);
    Array.from(container.querySelectorAll('a')).forEach(a => {
      expect(a.getAttribute('href')).not.toBe('/login');
      expect(a.getAttribute('href')).not.toBe('/signup');
    });
  });
});

describe('Nav — no instruction-text leaks', () => {
  it('renders no HARD RULES, Do NOT, or Part text', () => {
    const { container } = render(<Nav />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('Part 7');
  });
});
