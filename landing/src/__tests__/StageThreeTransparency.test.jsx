/**
 * Stage 3 — Product Transparency & Operations Foundation tests.
 *
 * Covers:
 *  - Overlap gate result: /docs NOT created (0/7 candidate pages passed)
 *  - Changelog gate result: /changelog NOT in sitemap or footer (no approved public entries)
 *  - Status gate result: /status NOT in sitemap or footer (no monitoring infrastructure)
 *  - Support gate result: /support NOT in sitemap or footer (no confirmed support infrastructure)
 *  - /developers: links to /implementation and /security-trust, does NOT link to /docs
 *  - /developers: exact approved availability language preserved (no public SDK, sandbox, API docs)
 *  - /developers: no invented API endpoints, schemas, SDK instructions, curl examples
 *  - /developers: no "FieldCore decides" or "FieldCore determines" language
 *  - /developers: execution remains in the institution's existing system
 *  - /developers: AI extraction separated from human verification
 *  - /developers: runtime evaluation described as deterministic
 *  - Footer: no dead links to unpublished Stage 3 routes
 *  - Sitemap: no Stage 3 routes that failed publication gates
 *  - Content integrity: no instruction text leaks
 *  - No legacy field-service content in Stage 3 additions
 */
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom';
import sitemap from '@/app/sitemap.js';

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

import DevelopersPage from '@/app/developers/page';
import Footer         from '@/components/Footer';

// ── Overlap gate: /docs not created ──────────────────────────────────────────

describe('Stage 3 overlap gate — /docs not published', () => {
  it('sitemap does not include /docs', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.every(u => !u.endsWith('/docs'))).toBe(true);
  });

  it('sitemap does not include any /docs/* sub-routes', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.every(u => !u.includes('/docs/'))).toBe(true);
  });

  it('footer does not link to /docs', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => {
      const href = a.getAttribute('href') || '';
      return !href.startsWith('/docs');
    })).toBe(true);
  });
});

// ── Changelog gate: not published ────────────────────────────────────────────

describe('Stage 3 changelog gate — /changelog not published', () => {
  it('sitemap does not include /changelog', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.every(u => !u.endsWith('/changelog'))).toBe(true);
  });

  it('sitemap does not include /release-notes', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.every(u => !u.endsWith('/release-notes'))).toBe(true);
  });

  it('footer does not link to /changelog', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/changelog')).toBe(true);
  });

  it('footer does not link to /release-notes', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/release-notes')).toBe(true);
  });
});

// ── Status gate: not published ────────────────────────────────────────────────

describe('Stage 3 status gate — /status not published', () => {
  it('sitemap does not include /status', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.every(u => !u.endsWith('/status'))).toBe(true);
  });

  it('footer does not link to /status', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/status')).toBe(true);
  });
});

// ── Support gate: not published ───────────────────────────────────────────────

describe('Stage 3 support gate — /support not published', () => {
  it('sitemap does not include /support', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.every(u => !u.endsWith('/support'))).toBe(true);
  });

  it('sitemap does not include /help', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.every(u => !u.endsWith('/help'))).toBe(true);
  });

  it('footer does not link to /support', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/support')).toBe(true);
  });
});

// ── /developers: resource links ───────────────────────────────────────────────

describe('/developers — resource cross-links', () => {
  it('links to /implementation', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.querySelector('a[href="/implementation"]')).toBeInTheDocument();
  });

  it('links to /security-trust', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.querySelector('a[href="/security-trust"]')).toBeInTheDocument();
  });

  it('does NOT link to /docs (docs not published)', () => {
    const { container } = render(<DevelopersPage />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => {
      const href = a.getAttribute('href') || '';
      return !href.startsWith('/docs');
    })).toBe(true);
  });
});

// ── /developers: approved availability language ────────────────────────────────

describe('/developers — approved availability language', () => {
  it('states external evaluation access is under controlled rollout', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('controlled rollout');
  });

  it('states external evaluation access is not generally available', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('not generally available');
  });

  it('states FieldCore does not present a self-service developer platform', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('self-service developer platform');
  });

  it('states FieldCore does not present a public SDK', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('public SDK');
  });

  it('states FieldCore does not present a public sandbox', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('public sandbox');
  });

  it('states no generally available API documentation', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('generally available API documentation');
  });

  it('does not claim FieldCore has a public SDK', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/FieldCore (has|provides|offers|ships) (a )?(public )?SDK/i);
  });

  it('does not claim a sandbox is available', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/sandbox (is )?available|try the sandbox|sandbox access/i);
  });
});

// ── /developers: no invented technical claims ──────────────────────────────────

describe('/developers — no invented API endpoints or schemas', () => {
  it('contains no curl command', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).not.toContain('curl');
  });

  it('contains no Authorization: Bearer header example', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).not.toContain('Bearer ');
  });

  it('contains no JSON schema or request body example', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/"actor":|"action":|"resource":/);
  });

  it('contains no npm install or yarn add instructions', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/npm install|yarn add|pip install/i);
  });

  it('contains no API endpoint path like /v1/ or /api/evaluate', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/\/v\d+\/|\/api\/evaluate|\/api\/auth/);
  });

  it('does not claim an API key is self-service or can be generated', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/generate.*key|create.*API key|self.service.*credential/i);
  });
});

// ── /developers: no "decides" or "determines" language ────────────────────────

describe('/developers — no "decides" or "determines" language', () => {
  it('does not say "FieldCore decides"', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).not.toMatch(/FieldCore decides/i);
  });

  it('does not say "FieldCore determines"', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).not.toMatch(/FieldCore determines/i);
  });
});

// ── /developers: evaluation model integrity ────────────────────────────────────

describe('/developers — evaluation model integrity', () => {
  it('describes runtime authorization evaluation as deterministic', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('deterministic');
  });

  it('states the existing system handles action execution', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).toContain('existing system');
  });

  it('FieldCore stops at the authorization decision', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('FieldCore stops at the authorization decision');
  });

  it('AI assists with reading authority evidence; human verification is separate', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).toContain('Human verification');
    expect(text).toContain('AI');
  });

  it('uses machine credentials for machine-to-machine access', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('machine credentials');
  });
});

// ── /developers: no instruction text leaks ────────────────────────────────────

describe('/developers — no instruction text leaks', () => {
  it('renders no instruction-text leaks', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('overlap gate');
    expect(text).not.toContain('STRICT GATE');
    expect(text).not.toContain('OWNER INPUT');
    expect(text).not.toContain('this prompt');
    expect(text).not.toContain('Part 3');
  });

  it('renders no legacy field-service language', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/technician|dispatch|scheduling|field service management/i);
  });
});

// ── /developers: no SLA or uptime claims ──────────────────────────────────────

describe('/developers — no SLA, uptime, or support claims', () => {
  it('does not claim an SLA or uptime guarantee', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/\d+\.?\d*% uptime|uptime SLA|SLA of|service level/i);
  });

  it('does not claim 24/7 support or phone support', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/24\/7|phone support|dedicated support|support ticket/i);
  });
});

// ── Sitemap: only published routes ────────────────────────────────────────────

describe('Sitemap — only published routes', () => {
  function getUrls() {
    return sitemap().map(e => e.url);
  }

  it('does not include /api or /api-reference', () => {
    const urls = getUrls();
    expect(urls.every(u => !u.endsWith('/api') && !u.endsWith('/api-reference'))).toBe(true);
  });

  it('does not include /reference or /guides', () => {
    const urls = getUrls();
    expect(urls.every(u => !u.endsWith('/reference') && !u.endsWith('/guides'))).toBe(true);
  });

  it('does not include /documentation', () => {
    const urls = getUrls();
    expect(urls.every(u => !u.endsWith('/documentation'))).toBe(true);
  });

  it('still includes /developers', () => {
    const urls = getUrls();
    expect(urls.some(u => u.endsWith('/developers'))).toBe(true);
  });

  it('still includes /security-trust', () => {
    const urls = getUrls();
    expect(urls.some(u => u.endsWith('/security-trust'))).toBe(true);
  });

  it('still includes /implementation', () => {
    const urls = getUrls();
    expect(urls.some(u => u.endsWith('/implementation'))).toBe(true);
  });
});

// ── Footer: no dead links to unpublished routes ────────────────────────────────

describe('Footer — no unpublished Stage 3 routes', () => {
  const UNPUBLISHED = ['/docs', '/changelog', '/status', '/support', '/help', '/api-reference'];

  UNPUBLISHED.forEach(route => {
    it(`footer does not link to ${route}`, () => {
      const { container } = render(<Footer />);
      const links = Array.from(container.querySelectorAll('a'));
      expect(links.every(a => a.getAttribute('href') !== route)).toBe(true);
    });
  });
});
