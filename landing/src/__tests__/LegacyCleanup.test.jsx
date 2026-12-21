/**
 * Legacy positioning cleanup verification tests.
 *
 * Covers:
 *  - Nav no longer links to redirected legacy routes (/features, /pricing, /compare, /verticals)
 *  - Nav Platform dropdown has authorization-appropriate destinations
 *  - Resources dropdown contains only real, canonical pages
 *  - Sitemap module exports only canonical routes
 *  - No legacy field-service copy in the nav
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import Nav from '@/components/Nav';
import sitemap from '@/app/sitemap.js';

// ── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className, onClick }) => (
    <a href={href} className={className} onClick={onClick}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter:   () => ({ push: vi.fn() }),
  usePathname: () => '/',
}));

beforeEach(() => {
  window.matchMedia = vi.fn(() => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

afterEach(() => {
  vi.clearAllMocks();
});

// Helpers — open dropdowns so their links appear in the DOM

function openPlatform(container) {
  const btn = Array.from(container.querySelectorAll('button')).find(
    b => b.textContent.trim().startsWith('Platform')
  );
  if (btn) fireEvent.click(btn);
}

function openResources(container) {
  const btn = Array.from(container.querySelectorAll('button')).find(
    b => b.textContent.trim().startsWith('Resources')
  );
  if (btn) fireEvent.click(btn);
}

// ── Nav — no legacy destinations ─────────────────────────────────────────────

describe('Nav — redirected routes removed from Platform dropdown', () => {
  it('Platform dropdown does not link to /features', () => {
    const { container } = render(<Nav />);
    openPlatform(container);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/features')).toBe(true);
  });

  it('Platform dropdown does not link to /pricing', () => {
    const { container } = render(<Nav />);
    openPlatform(container);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/pricing')).toBe(true);
  });

  it('Platform dropdown does not link to /compare', () => {
    const { container } = render(<Nav />);
    openPlatform(container);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/compare')).toBe(true);
  });

  it('Platform dropdown does not link to /updates', () => {
    const { container } = render(<Nav />);
    openPlatform(container);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/updates')).toBe(true);
  });
});

describe('Nav — redirected routes removed from Resources dropdown', () => {
  it('Resources dropdown does not link to /blog', () => {
    const { container } = render(<Nav />);
    openResources(container);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/blog')).toBe(true);
  });

  it('Resources dropdown does not link to /about', () => {
    const { container } = render(<Nav />);
    openResources(container);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/about')).toBe(true);
  });
});

describe('Nav — Solutions does not link to /verticals', () => {
  it('Solutions nav item does not link to /verticals', () => {
    const { container } = render(<Nav />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/verticals')).toBe(true);
  });
});

// ── Nav — authorization-appropriate destinations ──────────────────────────────

describe('Nav — authorization-appropriate destinations', () => {
  it('Platform nav item is a direct link to /platform', () => {
    const { container } = render(<Nav />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a =>
      a.textContent.trim() === 'Platform' &&
      a.getAttribute('href') === '/platform'
    )).toBe(true);
  });

  it('nav does not link to /#commercial-model anywhere', () => {
    const { container } = render(<Nav />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/#commercial-model')).toBe(true);
  });

  it('Resources dropdown links to /faq', () => {
    const { container } = render(<Nav />);
    openResources(container);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/faq')).toBe(true);
  });

  it('Resources dropdown links to /contact', () => {
    const { container } = render(<Nav />);
    openResources(container);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.some(a => a.getAttribute('href') === '/contact')).toBe(true);
  });

  it('retains all five nav group labels', () => {
    render(<Nav />);
    expect(screen.getAllByText('Platform').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Solutions').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Developers').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Security & Trust/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Resources').length).toBeGreaterThan(0);
  });
});

// ── Nav — no legacy field-service language ────────────────────────────────────

describe('Nav — no legacy field-service language', () => {
  it('nav text does not reference field-service management', () => {
    const { container } = render(<Nav />);
    expect(container.textContent).not.toMatch(/field.service management/i);
  });

  it('nav does not reference scheduling or dispatch as product nouns', () => {
    const { container } = render(<Nav />);
    // "Scheduling & Dispatch" was a features category — should not appear in nav
    expect(container.textContent).not.toContain('Scheduling & Calendar');
    expect(container.textContent).not.toContain('Dispatch');
  });

  it('nav does not reference invoicing', () => {
    const { container } = render(<Nav />);
    expect(container.textContent.toLowerCase()).not.toContain('invoic');
  });
});

// ── Sitemap — only canonical routes ──────────────────────────────────────────

describe('Sitemap — only canonical routes present', () => {
  function getUrls() {
    return sitemap().map(e => e.url);
  }

  it('does not include /features', () => {
    expect(getUrls().every(u => !u.endsWith('/features'))).toBe(true);
  });

  it('does not include /compare', () => {
    expect(getUrls().every(u => !u.endsWith('/compare'))).toBe(true);
  });

  it('does not include /verticals', () => {
    expect(getUrls().every(u => !u.endsWith('/verticals'))).toBe(true);
  });

  it('includes /about (live About page)', () => {
    expect(getUrls().some(u => u.endsWith('/about'))).toBe(true);
  });

  it('does not include /blog', () => {
    expect(getUrls().every(u => !u.endsWith('/blog'))).toBe(true);
  });

  it('does not include /updates', () => {
    expect(getUrls().every(u => !u.endsWith('/updates'))).toBe(true);
  });

  it('does not include /press', () => {
    expect(getUrls().every(u => !u.endsWith('/press'))).toBe(true);
  });

  it('does not include /partners', () => {
    expect(getUrls().every(u => !u.endsWith('/partners'))).toBe(true);
  });

  it('includes / (homepage)', () => {
    expect(getUrls().some(u => u === 'https://getfieldcore.com/')).toBe(true);
  });

  it('includes /faq', () => {
    expect(getUrls().some(u => u.endsWith('/faq'))).toBe(true);
  });

  it('includes /contact', () => {
    expect(getUrls().some(u => u.endsWith('/contact'))).toBe(true);
  });
});
