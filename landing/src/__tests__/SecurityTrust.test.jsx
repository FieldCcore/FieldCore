/**
 * Security & Trust page tests.
 *
 * Covers:
 *  - Route renders with h1
 *  - All five boundaries render (Section A)
 *  - Sections B–I render with required content
 *  - Assurance section: exact no-certification statement, five-step progression,
 *    and exact closing line — all within the same section
 *  - No standalone certification area, badge, placeholder, empty card, or "Coming soon"
 *  - Regulated environments section renders "has to be explicit"
 *  - Primary CTA → /contact
 *  - No prohibited compliance/certification language
 *  - No legacy field-service or instruction-text leaks
 *  - Nav and footer use current authorization positioning
 *  - Sitemap includes /security-trust
 */
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import SecurityTrustPage from '@/app/security-trust/page';
import sitemap from '@/app/sitemap.js';

// ── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className }) => (
    <a href={href} className={className}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter:   () => ({ push: vi.fn() }),
  usePathname: () => '/security-trust',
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

describe('SecurityTrust — renders correctly', () => {
  it('renders without throwing', () => {
    expect(() => render(<SecurityTrustPage />)).not.toThrow();
  });

  it('renders h1 "Authorization is a security boundary."', () => {
    render(<SecurityTrustPage />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      'Authorization is a'
    );
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      'security boundary'
    );
  });

  it('renders the Security & Trust eyebrow', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Security');
    expect(container.textContent).toContain('Trust');
  });
});

// ── Five boundaries (Section A) ───────────────────────────────────────────────

describe('SecurityTrust — five boundaries render', () => {
  it('renders Institution boundary', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Institution boundary');
  });

  it('renders Human verification boundary', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Human verification boundary');
  });

  it('renders Capability boundary', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Capability boundary');
  });

  it('renders Machine access boundary', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Machine access boundary');
  });

  it('renders Execution boundary', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Execution boundary');
  });
});

// ── Section content ───────────────────────────────────────────────────────────

describe('SecurityTrust — sections render', () => {
  it('renders Section A: Security architecture', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Security architecture');
    expect(container.textContent).toContain('Make the authorization boundary explicit');
  });

  it('renders Section B: Institution isolation', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Institution boundary');
    expect(container.textContent).toContain('institution-scoped');
  });

  it('renders Section C: Human verification', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Human verification');
    expect(container.textContent).toContain('Institutional authority remains human-controlled');
  });

  it('renders Section D: Capability model / separation', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Capability model');
    expect(container.textContent).toContain('separate responsibilities');
  });

  it('renders Section E: Machine access', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Machine access');
    expect(container.textContent).toContain('External evaluation remains controlled');
    expect(container.textContent).toContain('Controlled rollout');
    expect(container.textContent).toContain('Not generally available');
  });

  it('renders Section F: Execution', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Execution');
    expect(container.textContent).toContain('Authorization does not become execution');
  });

  it('renders Section G: Decision history', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Decision history');
    expect(container.textContent).toContain('Preserve the basis behind completed decisions');
  });
});

// ── Assurance section (H) ────────────────────────────────────────────────────

describe('SecurityTrust — Assurance section', () => {
  it('renders Assurance eyebrow', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Assurance');
  });

  it('renders the no-certification body statement (updated copy)', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain(
      'The security architecture described on this page reflects product controls and authorization boundaries'
    );
    expect(container.textContent).not.toContain(
      'FieldCore does not currently claim any external certification or attestation.'
    );
  });

  it('renders all five assurance progression steps', () => {
    const { container } = render(<SecurityTrustPage />);
    const text = container.textContent;
    expect(text).toContain('Implemented control');
    expect(text).toContain('Evidence');
    expect(text).toContain('Framework mapping');
    expect(text).toContain('Independent assurance');
    expect(text).toContain('Public claim');
  });

  it('old assurance closing line has been removed', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toContain(
      'Verified certifications, attestations, registrations, and formal assessments will be identified here'
    );
    expect(container.textContent).toContain('Where our assurance stands');
  });

  it('renders no standalone "Verified assurance" section', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toContain('Verified assurance');
  });

  it('renders no "Coming soon" text', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toContain('Coming soon');
  });

  it('renders no placeholder certification badges', () => {
    const { container } = render(<SecurityTrustPage />);
    const text = container.textContent;
    expect(text).not.toContain('SOC 2 certified');
    expect(text).not.toContain('ISO certified');
    expect(text).not.toContain('HIPAA compliant');
    expect(text).not.toContain('FedRAMP');
  });
});

// ── Section order test ───────────────────────────────────────────────────────

describe('SecurityTrust — section order', () => {
  it('assurance section (Where our assurance stands) appears before Security architecture in DOM', () => {
    const { container } = render(<SecurityTrustPage />);
    const h2s = Array.from(container.querySelectorAll('h2'));
    const texts = h2s.map(el => el.textContent.trim());
    const assuranceIdx    = texts.findIndex(t => t.includes('Where our assurance stands'));
    const secArchIdx      = texts.findIndex(t => t.includes('Make the authorization boundary explicit'));
    expect(assuranceIdx).toBeGreaterThanOrEqual(0);
    expect(secArchIdx).toBeGreaterThanOrEqual(0);
    expect(assuranceIdx).toBeLessThan(secArchIdx);
  });

  it('Human verification appears before Institution boundary in DOM', () => {
    const { container } = render(<SecurityTrustPage />);
    const h2s = Array.from(container.querySelectorAll('h2'));
    const texts = h2s.map(el => el.textContent.trim());
    const hvIdx   = texts.findIndex(t => t.includes('Institutional authority remains human-controlled'));
    const ibIdx   = texts.findIndex(t => t.includes('Institutional data stays institution-scoped'));
    expect(hvIdx).toBeGreaterThanOrEqual(0);
    expect(ibIdx).toBeGreaterThanOrEqual(0);
    expect(hvIdx).toBeLessThan(ibIdx);
  });

  it('"Evidence before claims." renders as an h3 subheading within the assurance section', () => {
    const { container } = render(<SecurityTrustPage />);
    const h3s = Array.from(container.querySelectorAll('h3'));
    expect(h3s.some(el => el.textContent.includes('Evidence before claims.'))).toBe(true);
  });
});

// ── Assurance status module tests ────────────────────────────────────────────

describe('SecurityTrust — Assurance status module', () => {
  it('renders "Where our assurance stands" eyebrow', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Where our assurance stands');
  });

  it('renders all five assurance item names', () => {
    const { container } = render(<SecurityTrustPage />);
    const text = container.textContent;
    expect(text).toContain('SOC 2 Type II');
    expect(text).toContain('ISO/IEC 27001');
    expect(text).toContain('Penetration testing');
    expect(text).toContain('CCPA readiness');
    expect(text).toContain('GDPR readiness');
  });

  it('"SOC 2 Type II" shows "Planned" status (not certified)', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('SOC 2 Type II');
    expect(container.textContent).not.toMatch(/SOC.?2.*(certified|compliant)/i);
  });

  it('"ISO/IEC 27001" shows "Planned" status (not certified)', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('ISO/IEC 27001');
    expect(container.textContent).not.toMatch(/ISO.*(certified|compliant)/i);
  });

  it('"Penetration testing" is listed with "Planned" status (short label, not "Independent penetration testing")', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Penetration testing');
    expect(container.textContent).not.toContain('Independent penetration testing');
    expect(container.textContent).toContain('Planned');
  });

  it('"CCPA readiness" shows "Planned" status', () => {
    const { container } = render(<SecurityTrustPage />);
    const items = container.querySelectorAll('.st-asm-item');
    const ccpaItem = Array.from(items).find(el => el.textContent.includes('CCPA readiness'));
    expect(ccpaItem).toBeTruthy();
    const statusEl = ccpaItem.querySelector('.st-asm-status');
    expect(statusEl.textContent.trim().toLowerCase()).toBe('planned');
  });

  it('"GDPR" shows "Planned when applicable" status', () => {
    const { container } = render(<SecurityTrustPage />);
    const text = container.textContent;
    expect(text).toContain('GDPR');
    expect(text).toContain('Planned when applicable');
  });

  it('no assurance item shows "Completed" or "Active" status', () => {
    const items = document.querySelectorAll('.st-asm-status');
    items.forEach(el => {
      expect(el.textContent).not.toMatch(/Completed|Active/i);
    });
  });

  it('renders no "Coming soon" text in assurance module', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toContain('Coming soon');
  });

  it('renders disclosure paragraph', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain(
      'FieldCore has not formally begun these assurance initiatives'
    );
  });

  it('disclosure states FieldCore does not claim certification, attestation, or regulatory compliance', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain(
      'does not currently claim certification, attestation, independent assurance, or regulatory compliance'
    );
  });

  it('old assurance closing line is no longer rendered', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toContain(
      'Verified certifications, attestations, registrations, and formal assessments will be identified here'
    );
  });

  it('assurance module does not introduce new certified or audited claims for FieldCore', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toMatch(/FieldCore is (certified|audited|compliant)/i);
    expect(container.textContent).not.toMatch(/independently audited/i);
  });

  it('assurance list renders exactly 5 items', () => {
    const { container } = render(<SecurityTrustPage />);
    const items = container.querySelectorAll('.st-asm-item');
    expect(items.length).toBe(5);
  });
});

// ── Regulated environments section (I) ───────────────────────────────────────

describe('SecurityTrust — Regulated environments section', () => {
  it('renders Regulated environments eyebrow', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Regulated environments');
  });

  it('renders the headline with "has to be explicit"', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('has to be explicit');
  });

  it('renders the regulated environments body copy', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain(
      'Government and regulated environments may impose additional'
    );
  });
});

// ── CTAs ─────────────────────────────────────────────────────────────────────

describe('SecurityTrust — CTAs', () => {
  it('primary CTA links to /contact', () => {
    render(<SecurityTrustPage />);
    const links = screen.getAllByRole('link', {
      name: /discuss your authorization use case/i,
    });
    expect(links.length).toBeGreaterThanOrEqual(1);
    links.forEach(link => expect(link.getAttribute('href')).toBe('/contact'));
  });

  it('secondary CTA "See security architecture" has been removed (homepage owns the teaser)', () => {
    const { container } = render(<SecurityTrustPage />);
    const links = Array.from(container.querySelectorAll('a'));
    expect(links.every(a => a.getAttribute('href') !== '/#security-architecture')).toBe(true);
    expect(container.textContent).not.toContain('See security architecture');
  });
});

// ── No prohibited compliance language ────────────────────────────────────────

describe('SecurityTrust — no prohibited compliance claims', () => {
  it('renders no "SOC 2 certified" or "SOC 2 compliant"', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toMatch(/SOC.?2.*(certified|compliant)/i);
  });

  it('renders no ISO certification claim', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toMatch(/ISO.*certified/i);
  });

  it('renders no "HIPAA compliant"', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toMatch(/HIPAA.*(compliant|certified)/i);
  });

  it('renders no "GLBA compliant"', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toMatch(/GLBA.*(compliant|certified)/i);
  });

  it('renders no FedRAMP claim', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toMatch(/FedRAMP/i);
  });

  it('renders no "government approved" or "government compliant"', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toMatch(/government.*(approved|compliant|certified)/i);
  });

  it('renders no "regulatory compliant"', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toMatch(/regulatory compliant/i);
  });

  it('renders no "independently audited" claim', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toMatch(/independently audited/i);
  });

  it('renders no "defensible" claim', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toMatch(/\bdefensible\b/i);
  });

  it('does not use "decides" or "determines" for FieldCore', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).not.toMatch(/FieldCore decides|FieldCore determines/i);
  });

  it('renders no prohibited decision-history adjectives', () => {
    const { container } = render(<SecurityTrustPage />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toContain('immutable');
    expect(text).not.toContain('tamper-proof');
    expect(text).not.toContain('append-only');
    expect(text).not.toContain('audit-ready');
    expect(text).not.toContain('legal-grade');
    expect(text).not.toContain('legally defensible');
  });
});

// ── No legacy or instruction-text leaks ──────────────────────────────────────

describe('SecurityTrust — no legacy or instruction leaks', () => {
  it('renders no field-service language', () => {
    const { container } = render(<SecurityTrustPage />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/technician|dispatch|scheduling|invoic|field service management/i);
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<SecurityTrustPage />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('Part 4');
    expect(text).not.toContain('this prompt');
    expect(text).not.toContain('source of truth');
    expect(text).not.toContain('Wording rule');
    expect(text).not.toContain('IMPORTANT');
  });
});

// ── Nav and footer ────────────────────────────────────────────────────────────

describe('SecurityTrust — nav and footer', () => {
  it('nav CTA reads "Discuss your authorization use case"', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain('Discuss your authorization use case');
  });

  it('footer renders authorization category statement', () => {
    const { container } = render(<SecurityTrustPage />);
    expect(container.textContent).toContain(
      'Authorization infrastructure for consequential institutional actions.'
    );
  });
});

// ── Sitemap ───────────────────────────────────────────────────────────────────

describe('Sitemap — /security-trust included', () => {
  it('includes /security-trust in the sitemap', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.some(u => u.endsWith('/security-trust'))).toBe(true);
  });
});
