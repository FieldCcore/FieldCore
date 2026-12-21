/**
 * Section 19 — Footer and navigation consistency tests.
 *
 * Covers:
 *  - Footer renders with correct brand copy, links, and copyright
 *  - No placeholder, legacy, or href="#" links
 *  - Navigation primary CTA is standardized ("Discuss your authorization use case" → /contact)
 *  - Old "Request a demo" wording is absent from navigation
 *  - Sections 1, 16, and 18 remain aligned on the same CTA wording
 *  - No legacy field-service copy in footer or navigation
 *  - No instruction-text leaks
 */
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import Footer from '@/components/Footer';
import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import CommercialModel from '@/components/CommercialModel';
import FinalCTA from '@/components/FinalCTA';

// ── Mocks ─────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className, 'aria-label': ariaLabel, onClick, style }) => (
    <a href={href} className={className} aria-label={ariaLabel} onClick={onClick} style={style}>
      {children}
    </a>
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/',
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

// ── Footer tests ───────────────────────────────────────────────────────────────

describe('Section 19 — Footer', () => {

  describe('Brand identity', () => {
    it('renders a <footer> element', () => {
      render(<Footer />);
      expect(document.querySelector('footer')).toBeTruthy();
    });

    it('renders the FieldCore wordmark', () => {
      const { container } = render(<Footer />);
      expect(container.textContent).toContain('FIELDCORE');
    });

    it('renders the exact category statement', () => {
      const { container } = render(<Footer />);
      expect(container.textContent).toContain(
        'Authorization infrastructure for consequential institutional actions.'
      );
    });

    it('the brand name links to /', () => {
      render(<Footer />);
      const brandLink = document.querySelector('.footer-brand-name');
      expect(brandLink.getAttribute('href')).toBe('/');
    });

    it('renders the copyright with fixed year 2026', () => {
      const { container } = render(<Footer />);
      expect(container.textContent).toContain('© 2026 FieldCore Inc.');
    });

    it('does not use legacy brand tag "The operating system for service businesses"', () => {
      const { container } = render(<Footer />);
      expect(container.textContent).not.toContain('operating system for service businesses');
    });
  });

  describe('Navigation links — real destinations only', () => {
    it('links to /#how-it-works', () => {
      render(<Footer />);
      const links = Array.from(document.querySelectorAll('a'));
      expect(links.some(a => a.getAttribute('href') === '/#how-it-works')).toBe(true);
    });

    it('links to /#enterprise (updated from /#commercial-model)', () => {
      render(<Footer />);
      const links = Array.from(document.querySelectorAll('a'));
      expect(links.some(a => a.getAttribute('href') === '/#enterprise')).toBe(true);
      expect(links.every(a => a.getAttribute('href') !== '/#commercial-model')).toBe(true);
    });

    it('links to /faq', () => {
      render(<Footer />);
      const links = Array.from(document.querySelectorAll('a'));
      expect(links.some(a => a.getAttribute('href') === '/faq')).toBe(true);
    });

    it('links to /contact', () => {
      render(<Footer />);
      const links = Array.from(document.querySelectorAll('a'));
      expect(links.some(a => a.getAttribute('href') === '/contact')).toBe(true);
    });

    it('links to /privacy in the legal bar', () => {
      render(<Footer />);
      const legalLinks = Array.from(document.querySelectorAll('.footer-legal a'));
      expect(legalLinks.some(a => a.getAttribute('href') === '/privacy')).toBe(true);
    });

    it('does not link to /terms in the legal bar (unpublished)', () => {
      render(<Footer />);
      const legalLinks = Array.from(document.querySelectorAll('.footer-legal a'));
      expect(legalLinks.some(a => a.getAttribute('href') === '/terms')).toBe(false);
    });

    it('contains no href="#" placeholder links', () => {
      render(<Footer />);
      const links = Array.from(document.querySelectorAll('a'));
      links.forEach(a => {
        expect(a.getAttribute('href')).not.toBe('#');
        expect(a.getAttribute('href')).not.toBe('');
      });
    });

    it('contains no javascript:void links', () => {
      render(<Footer />);
      const links = Array.from(document.querySelectorAll('a'));
      links.forEach(a => {
        expect(a.getAttribute('href')).not.toContain('javascript:');
      });
    });
  });

  describe('No legacy or invented content', () => {
    it('renders no legacy field-service copy', () => {
      const { container } = render(<Footer />);
      const text = container.textContent.toLowerCase();
      expect(text).not.toMatch(/field.service|technician|scheduling|dispatch|invoicing|mobile detailer|hvac|plumber|landscaper/i);
    });

    it('renders no invented routes (/docs, /changelog, /status, /blog in links)', () => {
      render(<Footer />);
      const links = Array.from(document.querySelectorAll('a'));
      const hrefs = links.map(a => a.getAttribute('href'));
      expect(hrefs).not.toContain('/docs');
      expect(hrefs).not.toContain('/changelog');
      expect(hrefs).not.toContain('/status');
      expect(hrefs).not.toContain('/blog');
    });

    it('renders no instruction-text leaks', () => {
      const { container } = render(<Footer />);
      const text = container.textContent;
      expect(text).not.toContain('HARD RULES');
      expect(text).not.toContain('Do NOT');
      expect(text).not.toContain('Part 3');
      expect(text).not.toContain('route audit');
      expect(text).not.toContain('CRITICAL');
      expect(text).not.toContain('report only');
      expect(text).not.toContain('this prompt');
      expect(text).not.toContain('legacy positioning');
    });

    it('has footer nav with accessible label', () => {
      render(<Footer />);
      const nav = document.querySelector('.footer-nav');
      expect(nav).toBeTruthy();
      expect(nav.getAttribute('aria-label')).toBeTruthy();
    });
  });
});

// ── Navigation CTA standardization ────────────────────────────────────────────

describe('Navigation CTA standardization', () => {

  it('desktop nav CTA reads "Discuss your authorization use case"', () => {
    render(<Nav />);
    const links = screen.getAllByRole('link', { name: /discuss your authorization use case/i });
    expect(links.length).toBeGreaterThan(0);
    expect(links[0].getAttribute('href')).toBe('/contact');
  });

  it('nav does not render "Request a demo" as a CTA', () => {
    const { container } = render(<Nav />);
    const ctaArea = container.querySelector('.nav-ctas');
    if (ctaArea) {
      expect(ctaArea.textContent).not.toContain('Request a demo');
    }
  });

  it('nav does not render "Request an enterprise demo"', () => {
    const { container } = render(<Nav />);
    expect(container.textContent).not.toContain('Request an enterprise demo');
  });

  it('nav CTA destination is /contact', () => {
    render(<Nav />);
    const links = screen.getAllByRole('link', { name: /discuss your authorization use case/i });
    links.forEach(link => {
      expect(link.getAttribute('href')).toBe('/contact');
    });
  });

  it('logo links to /', () => {
    render(<Nav />);
    const logo = screen.getByText(/FIELDCORE/i).closest('a');
    expect(logo.getAttribute('href')).toBe('/');
  });

  it('desktop nav does not render a Sign in link', () => {
    const { container } = render(<Nav />);
    const ctaArea = container.querySelector('.nav-ctas');
    expect(ctaArea.textContent).not.toMatch(/sign\s*in/i);
  });

  it('no rendered nav link points to /login', () => {
    const { container } = render(<Nav />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/login')).toBe(true);
  });
});

// ── Site-wide CTA consistency ─────────────────────────────────────────────────

describe('Site-wide CTA consistency — Sections 1, 16, 18 and navigation', () => {

  it('Section 1 (Hero) primary CTA reads "Discuss your authorization use case"', () => {
    const { container } = render(<Hero />);
    expect(container.textContent).toContain('Discuss your authorization use case');
  });

  it('Section 1 (Hero) primary CTA links to /contact', () => {
    render(<Hero />);
    const cta = screen.getByRole('link', { name: /discuss your authorization use case/i });
    expect(cta.getAttribute('href')).toBe('/contact');
  });

  it('Section 16 (CommercialModel) CTA reads "Discuss your authorization use case"', () => {
    render(<CommercialModel />);
    const { container } = render(<CommercialModel />);
    expect(container.textContent).toContain('Discuss your authorization use case');
  });

  it('Section 18 (FinalCTA) primary CTA reads "Discuss your authorization use case"', () => {
    render(<FinalCTA />);
    const { container } = render(<FinalCTA />);
    expect(container.textContent).toContain('Discuss your authorization use case');
  });

  it('no component in the set renders "Request a demo" or "Request an enterprise demo"', () => {
    const { container: heroC } = render(<Hero />);
    expect(heroC.textContent).not.toContain('Request an enterprise demo');

    const { container: cmC } = render(<CommercialModel />);
    expect(cmC.textContent).not.toContain('Request a demo');

    const { container: finC } = render(<FinalCTA />);
    expect(finC.textContent).not.toContain('Request a demo');
  });
});

// ── Sign in removal ───────────────────────────────────────────────────────────

describe('Sign in removed — no public login access', () => {
  it('footer renders no link to /login', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/login')).toBe(true);
  });

  it('footer renders no "Sign in" text', () => {
    const { container } = render(<Footer />);
    expect(container.textContent).not.toMatch(/sign\s*in/i);
  });

  it('nav renders no "Sign in" text at all', () => {
    const { container } = render(<Nav />);
    expect(container.textContent).not.toMatch(/\bsign\s*in\b/i);
  });
});

// ── Safety ────────────────────────────────────────────────────────────────────

describe('Safety — footer and navigation', () => {
  it('footer contains no legacy field-service language', () => {
    const { container } = render(<Footer />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/field.service|technician|scheduling|dispatch|mobile detailer|hvac|plumber/i);
  });

  it('nav contains no legacy field-service language', () => {
    const { container } = render(<Nav />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/field.service management|service business|mobile detailer|hvac|plumber/i);
  });
});
