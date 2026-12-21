/**
 * /login route retirement tests.
 *
 * Covers:
 *  - /login renders the LegacyRetired treatment (no form, no inputs, no submit button)
 *  - No password input or credential-submit button rendered
 *  - No "Sign in" heading or "Access your FieldCore account" copy
 *  - /login is absent from the sitemap
 *  - No instruction-text leaks
 */
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import LoginPage from '@/app/login/page.jsx';
import sitemap from '@/app/sitemap.js';

// ── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className }) => (
    <a href={href} className={className}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter:   () => ({ push: vi.fn() }),
  usePathname: () => '/login',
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

// ── Retired treatment ─────────────────────────────────────────────────────────

describe('/login — retired treatment', () => {
  it('renders without throwing', () => {
    expect(() => render(<LoginPage />)).not.toThrow();
  });

  it('renders the retirement message', () => {
    const { container } = render(<LoginPage />);
    expect(container.textContent).toContain(
      'This page is no longer part of the current FieldCore product experience.'
    );
  });

  it('renders no password input', () => {
    const { container } = render(<LoginPage />);
    expect(container.querySelector('input[type="password"]')).toBeNull();
  });

  it('renders no email input', () => {
    const { container } = render(<LoginPage />);
    expect(container.querySelector('input[type="email"]')).toBeNull();
  });

  it('renders no form element', () => {
    const { container } = render(<LoginPage />);
    expect(container.querySelector('form')).toBeNull();
  });

  it('renders no credential-submit button', () => {
    const { container } = render(<LoginPage />);
    const buttons = Array.from(container.querySelectorAll('button'));
    const signInButtons = buttons.filter(b => /sign\s*in/i.test(b.textContent));
    expect(signInButtons).toHaveLength(0);
  });

  it('renders no "Sign in" heading', () => {
    const { container } = render(<LoginPage />);
    const headings = Array.from(container.querySelectorAll('h1, h2'));
    expect(headings.every(h => !/sign\s*in/i.test(h.textContent))).toBe(true);
  });

  it('renders no "Access your FieldCore account" copy', () => {
    const { container } = render(<LoginPage />);
    expect(container.textContent).not.toContain('Access your FieldCore account');
  });

  it('renders no "Start free trial" link', () => {
    const { container } = render(<LoginPage />);
    expect(container.textContent).not.toContain('Start free trial');
  });

  it('contains the .retired-wrap element', () => {
    const { container } = render(<LoginPage />);
    expect(container.querySelector('.retired-wrap')).toBeTruthy();
  });
});

// ── Sitemap ───────────────────────────────────────────────────────────────────

describe('/login — absent from sitemap', () => {
  it('sitemap does not include /login', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.every(u => !u.endsWith('/login'))).toBe(true);
  });
});

// ── No instruction-text leaks ─────────────────────────────────────────────────

describe('/login — no instruction-text leaks', () => {
  it('renders no instruction-text leaks', () => {
    const { container } = render(<LoginPage />);
    const text = container.textContent;
    expect(text).not.toContain('CASE C');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
    expect(text).not.toContain('Owner decision');
  });
});
