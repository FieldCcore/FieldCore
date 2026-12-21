/**
 * Type C route hardening tests — LegacyRetired neutral retired state.
 *
 * Covers:
 *  - Component renders without runtime failure
 *  - Exact required copy is present
 *  - Recovery link points to /
 *  - No legacy field-service content in the retired state
 *  - No instruction-text leaks
 *  - Sitemap absent (covered in LegacyCleanup.test.jsx — verified here by reference)
 *  - Nav/footer use current authorization-focused positioning
 */
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import LegacyRetired from '@/components/LegacyRetired';
import sitemap from '@/app/sitemap.js';

// ── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className }) => (
    <a href={href} className={className}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter:   () => ({ push: vi.fn() }),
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

// ── Renders correctly ─────────────────────────────────────────────────────────

describe('LegacyRetired — renders correctly', () => {
  it('renders without throwing', () => {
    expect(() => render(<LegacyRetired />)).not.toThrow();
  });

  it('renders the "FieldCore" wordmark label', () => {
    const { container } = render(<LegacyRetired />);
    expect(container.textContent).toContain('FieldCore');
  });

  it('renders the exact retirement message', () => {
    const { container } = render(<LegacyRetired />);
    expect(container.textContent).toContain(
      'This page is no longer part of the current FieldCore product experience.'
    );
  });

  it('renders the exact CTA label', () => {
    const { container } = render(<LegacyRetired />);
    expect(container.textContent).toContain('Explore the current FieldCore platform');
  });

  it('recovery link points to /', () => {
    render(<LegacyRetired />);
    const link = screen.getByRole('link', { name: /explore the current fieldcore platform/i });
    expect(link.getAttribute('href')).toBe('/');
  });
});

// ── No legacy field-service content ──────────────────────────────────────────

describe('LegacyRetired — no legacy field-service content', () => {
  it('renders no field-service product references', () => {
    const { container } = render(<LegacyRetired />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/field.service|field service management/i);
  });

  it('renders no technician / dispatch / scheduling language', () => {
    const { container } = render(<LegacyRetired />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/technician|dispatch|scheduling|recurring job/i);
  });

  it('renders no invoicing or payment product references', () => {
    const { container } = render(<LegacyRetired />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/invoic|payment|deposit|card on file/i);
  });

  it('renders no trade vertical references', () => {
    const { container } = render(<LegacyRetired />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/mobile detailer|hvac|plumb|landscap|pressure wash|pool service|pest control|appliance repair/i);
  });

  it('renders no legacy brand tag', () => {
    const { container } = render(<LegacyRetired />);
    expect(container.textContent).not.toContain('operating system for service businesses');
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<LegacyRetired />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('TYPE C');
    expect(text).not.toContain('this prompt');
    expect(text).not.toContain('legacy positioning');
  });

  it('renders no legacy product marketing claims', () => {
    const { container } = render(<LegacyRetired />);
    const text = container.textContent;
    expect(text).not.toContain('Start free trial');
    expect(text).not.toContain('No per-user fees');
    expect(text).not.toContain('Route optimization');
    expect(text).not.toContain('No-Show Clock');
  });
});

// ── Nav and footer — current authorization positioning ────────────────────────

describe('LegacyRetired — nav uses current authorization-focused positioning', () => {
  it('nav CTA reads "Discuss your authorization use case"', () => {
    const { container } = render(<LegacyRetired />);
    expect(container.textContent).toContain('Discuss your authorization use case');
  });

  it('footer renders authorization category statement', () => {
    const { container } = render(<LegacyRetired />);
    expect(container.textContent).toContain(
      'Authorization infrastructure for consequential institutional actions.'
    );
  });

  it('no legacy field-service language in nav or footer', () => {
    const { container } = render(<LegacyRetired />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/field.service management|service business|mobile detailer|hvac|plumber/i);
  });
});

// ── Sitemap — Type C routes absent ───────────────────────────────────────────

describe('Sitemap — Type C routes absent', () => {
  function getUrls() {
    return sitemap().map(e => e.url);
  }

  const TYPE_C_ROUTES = ['/blog', '/updates', '/press', '/partners', '/careers'];

  TYPE_C_ROUTES.forEach(route => {
    it(`does not include ${route} in sitemap`, () => {
      expect(getUrls().every(u => !u.endsWith(route))).toBe(true);
    });
  });
});

// ── Content specificity — retired state is minimal ───────────────────────────

describe('LegacyRetired — retired state is minimal', () => {
  it('does not render a form or input', () => {
    const { container } = render(<LegacyRetired />);
    expect(container.querySelector('form')).toBeNull();
    expect(container.querySelector('input')).toBeNull();
  });

  it('renders only one recovery link to /', () => {
    const { container } = render(<LegacyRetired />);
    const recoveryLinks = Array.from(container.querySelectorAll('a[href="/"]')).filter(
      a => a.textContent.includes('Explore the current')
    );
    expect(recoveryLinks.length).toBe(1);
  });

  it('contains the .retired-wrap element', () => {
    const { container } = render(<LegacyRetired />);
    expect(container.querySelector('.retired-wrap')).toBeTruthy();
  });

  it('contains the .retired-inner element', () => {
    const { container } = render(<LegacyRetired />);
    expect(container.querySelector('.retired-inner')).toBeTruthy();
  });
});
