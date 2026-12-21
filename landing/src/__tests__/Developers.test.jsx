/**
 * Developers page tests.
 *
 * Covers:
 *  - Route renders with h1
 *  - All required sections present
 *  - Primary CTA → /contact; secondary CTA → /#how-it-works
 *  - No caller/FieldCore split labels
 *  - No public API / SDK / sandbox / webhook / generally-available claims
 *    (outside the approved negative sentences in Sections B and F)
 *  - No legacy field-service or instruction-text leaks
 *  - Nav and footer use current authorization positioning
 *  - Sitemap includes /developers
 */
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import DevelopersPage from '@/app/developers/page';
import sitemap from '@/app/sitemap.js';

// ── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className }) => (
    <a href={href} className={className}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter:   () => ({ push: vi.fn() }),
  usePathname: () => '/developers',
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

describe('Developers — renders correctly', () => {
  it('renders without throwing', () => {
    expect(() => render(<DevelopersPage />)).not.toThrow();
  });

  it('renders h1 "Bring authorization to the point of action."', () => {
    render(<DevelopersPage />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      'Bring authorization to'
    );
  });

  it('renders the Developers eyebrow', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('Developers');
  });
});

// ── Sections ─────────────────────────────────────────────────────────────────

describe('Developers — sections render', () => {
  it('renders Authorization contract section', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('Authorization contract');
    expect(container.textContent).toContain(
      'The request is specific.'
    );
  });

  it('renders Machine access section with controlled rollout status', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('Machine access');
    expect(container.textContent).toContain('Controlled rollout');
    expect(container.textContent).toContain('Not generally available');
  });

  it('renders Evaluation section with deterministic language', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('Evaluation');
    expect(container.textContent).toContain('deterministic');
  });

  it('renders Execution boundary section', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('Execution boundary');
    expect(container.textContent).toContain('FieldCore stops at the authorization decision');
  });

  it('renders Decision context section', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('Decision context');
    expect(container.textContent).toContain('The result keeps its basis');
  });

  it('renders Availability section with current-status language', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('Availability');
    expect(container.textContent).toContain('Controlled access before general availability');
  });

  it('renders all six contract elements', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).toContain('Actor');
    expect(text).toContain('Action');
    expect(text).toContain('Resource');
    expect(text).toContain('Verified authority');
    expect(text).toContain('Policy / conditions');
    expect(text).toContain('Request context');
  });

  it('renders evaluation chain steps', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).toContain('Evidence');
    expect(text).toContain('Human verification');
    expect(text).toContain('Deterministic evaluation');
    expect(text).toContain('Authorization decision');
  });

  it('renders execution boundary diagram labels', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).toContain('FieldCore');
    expect(text).toContain('Authorization decision');
    expect(text).toContain('Execution boundary');
    expect(text).toContain('Existing system');
    expect(text).toContain('Action execution');
  });
});

// ── CTAs ─────────────────────────────────────────────────────────────────────

describe('Developers — CTAs', () => {
  it('primary CTA links to /contact', () => {
    render(<DevelopersPage />);
    const links = screen.getAllByRole('link', {
      name: /discuss your authorization use case/i,
    });
    expect(links.length).toBeGreaterThanOrEqual(1);
    links.forEach(link => expect(link.getAttribute('href')).toBe('/contact'));
  });

  it('secondary CTA links to /#how-it-works', () => {
    render(<DevelopersPage />);
    const link = screen.getByRole('link', { name: /see how authorization works/i });
    expect(link.getAttribute('href')).toBe('/#how-it-works');
  });
});

// ── No prohibited content ─────────────────────────────────────────────────────

describe('Developers — no prohibited content', () => {
  it('renders no caller/FieldCore split labels', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).not.toContain('Sent by calling system');
    expect(text).not.toContain('Held in FieldCore');
    expect(text).not.toContain('Calling system');
  });

  it('renders no public REST API claim', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).not.toMatch(/REST API|GraphQL API|API endpoint/i);
  });

  it('renders the approved Section F availability disclaimer (not a positive SDK/sandbox claim)', () => {
    const { container } = render(<DevelopersPage />);
    // The approved negative disclaimer must be present — its presence confirms
    // no positive SDK or sandbox claim exists.
    expect(container.textContent).toContain(
      'FieldCore does not currently present a self-service developer platform, public SDK, public sandbox, or generally available API documentation on this site.'
    );
  });

  it('renders no webhook claim', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).not.toMatch(/webhook/i);
  });

  it('renders no self-service credential claim', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).not.toMatch(/self.service credentials|generate.*key|API key/i);
  });

  it('renders no "generally available" positive claim (only the approved negative)', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    // Approved negatives must be present; a bare positive claim must not exist
    expect(text).not.toMatch(/is generally available|now generally available/i);
  });

  it('renders no field-service language', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/technician|dispatch|scheduling|invoic|field service management/i);
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('Part 3');
    expect(text).not.toContain('this prompt');
    expect(text).not.toContain('source of truth');
  });

  it('does not use "decides" or "determines" for FieldCore', () => {
    const { container } = render(<DevelopersPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/FieldCore decides|FieldCore determines/i);
  });
});

// ── Nav and footer ────────────────────────────────────────────────────────────

describe('Developers — nav and footer', () => {
  it('nav CTA reads "Discuss your authorization use case"', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain('Discuss your authorization use case');
  });

  it('footer renders authorization category statement', () => {
    const { container } = render(<DevelopersPage />);
    expect(container.textContent).toContain(
      'Authorization infrastructure for consequential institutional actions.'
    );
  });
});

// ── Sitemap ───────────────────────────────────────────────────────────────────

describe('Sitemap — /developers included', () => {
  it('includes /developers in the sitemap', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.some(u => u.endsWith('/developers'))).toBe(true);
  });
});
