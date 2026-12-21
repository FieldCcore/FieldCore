/**
 * Phase 2 Trust & Procurement tests.
 *
 * Covers:
 *  - /trust  — Trust & Legal hub renders, resource index links, assurance summary, contractual note
 *  - /ai-data-use — AI participation, human boundary, runtime evaluation, limits, no prohibited claims
 *  - /acceptable-use — Permitted purpose, prohibited uses list, no Terms reference
 *  - /security-reporting — What to report, how to report (hello@getfieldcore.com), responsible disclosure, no bounty/SLA
 *  - Shared assurance data — security-trust and trust hub import from same module
 *  - Footer — Trust & Legal column links (/trust, /ai-data-use, /acceptable-use, /security-reporting)
 *  - Sitemap — 4 new trust routes present, /subprocessors and /dpa absent
 *  - No prohibited claims across all Phase 2 pages (no certification/compliance/bounty/SLA/DPA/subprocessors)
 */
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom';
import sitemap from '@/app/sitemap.js';

// ── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className, style, role }) => (
    <a href={href} className={className} style={style} role={role}>{children}</a>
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

import TrustPage           from '@/app/trust/page';
import AiDataUsePage       from '@/app/ai-data-use/page';
import AcceptableUsePage   from '@/app/acceptable-use/page';
import SecurityReportingPage from '@/app/security-reporting/page';
import Footer              from '@/components/Footer';
import { ASSURANCE_STATUS_ITEMS } from '@/data/assuranceData';

// ── /trust — Trust & Legal hub ────────────────────────────────────────────────

describe('/trust — renders correctly', () => {
  it('renders without throwing', () => {
    expect(() => render(<TrustPage />)).not.toThrow();
  });

  it('renders the "Trust & Legal" eyebrow', () => {
    const { container } = render(<TrustPage />);
    expect(container.textContent).toContain('Trust & Legal');
  });

  it('renders the hero headline fragment', () => {
    const { container } = render(<TrustPage />);
    expect(container.textContent).toContain('Trust resources for');
    expect(container.textContent).toContain('institutional buyers.');
  });
});

describe('/trust — resource index links', () => {
  it('links to /security-trust', () => {
    const { container } = render(<TrustPage />);
    expect(container.querySelector('a[href="/security-trust"]')).toBeInTheDocument();
  });

  it('links to /ai-data-use', () => {
    const { container } = render(<TrustPage />);
    expect(container.querySelector('a[href="/ai-data-use"]')).toBeInTheDocument();
  });

  it('links to /acceptable-use', () => {
    const { container } = render(<TrustPage />);
    expect(container.querySelector('a[href="/acceptable-use"]')).toBeInTheDocument();
  });

  it('links to /security-reporting', () => {
    const { container } = render(<TrustPage />);
    expect(container.querySelector('a[href="/security-reporting"]')).toBeInTheDocument();
  });

  it('links to /privacy', () => {
    const { container } = render(<TrustPage />);
    expect(container.querySelector('a[href="/privacy"]')).toBeInTheDocument();
  });

  it('does not link to /terms (unpublished)', () => {
    const { container } = render(<TrustPage />);
    expect(container.querySelector('a[href="/terms"]')).not.toBeInTheDocument();
  });
});

describe('/trust — assurance summary', () => {
  it('renders all 5 assurance item names from shared data', () => {
    const { container } = render(<TrustPage />);
    ASSURANCE_STATUS_ITEMS.forEach(item => {
      expect(container.textContent).toContain(item.name);
    });
  });

  it('renders SOC 2 Type II status as "Planned"', () => {
    const { container } = render(<TrustPage />);
    expect(container.textContent).toContain('Planned');
  });

  it('renders GDPR readiness status as "Planned when applicable"', () => {
    const { container } = render(<TrustPage />);
    expect(container.textContent).toContain('Planned when applicable');
  });

  it('does not claim certification or attestation', () => {
    const { container } = render(<TrustPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/SOC.?2.*(certified|compliant|achieved)/i);
    expect(text).not.toMatch(/ISO.*certified/i);
    expect(text).not.toMatch(/HIPAA.*(compliant|certified)/i);
  });
});

describe('/trust — contractual materials section', () => {
  it('renders the "Enterprise procurement" section', () => {
    const { container } = render(<TrustPage />);
    expect(container.textContent).toContain('Enterprise procurement');
  });

  it('mentions data processing agreements availability through sales', () => {
    const { container } = render(<TrustPage />);
    expect(container.textContent).toContain('Data processing agreements');
    expect(container.textContent).toContain('sales process');
  });

  it('links to /contact', () => {
    const { container } = render(<TrustPage />);
    const links = Array.from(container.querySelectorAll('a[href="/contact"]'));
    expect(links.length).toBeGreaterThanOrEqual(1);
  });

  it('does not publish a DPA as a static document', () => {
    const { container } = render(<TrustPage />);
    expect(container.querySelector('a[href="/dpa"]')).not.toBeInTheDocument();
    expect(container.querySelector('a[href="/subprocessors"]')).not.toBeInTheDocument();
  });
});

// ── /ai-data-use ─────────────────────────────────────────────────────────────

describe('/ai-data-use — renders correctly', () => {
  it('renders without throwing', () => {
    expect(() => render(<AiDataUsePage />)).not.toThrow();
  });

  it('renders the "AI & Data Use" eyebrow', () => {
    const { container } = render(<AiDataUsePage />);
    expect(container.textContent).toContain('AI & Data Use');
  });

  it('renders the hero headline fragments', () => {
    const { container } = render(<AiDataUsePage />);
    expect(container.textContent).toContain('AI reads.');
    expect(container.textContent).toContain('Humans verify.');
  });
});

describe('/ai-data-use — AI participation section', () => {
  it('describes AI-assisted extraction', () => {
    const { container } = render(<AiDataUsePage />);
    expect(container.textContent).toContain('AI-assisted extraction');
    expect(container.textContent).toContain('Authority Instrument');
  });

  it('states that extraction is presented to a human verifier', () => {
    const { container } = render(<AiDataUsePage />);
    expect(container.textContent).toContain('human verifier');
  });
});

describe('/ai-data-use — human verification boundary section', () => {
  it('states that verification is performed by a human', () => {
    const { container } = render(<AiDataUsePage />);
    expect(container.textContent).toContain('authenticated human');
  });

  it('states AI does not verify an Authority Instrument', () => {
    const { container } = render(<AiDataUsePage />);
    expect(container.textContent).toContain('do not verify an Authority Instrument');
  });
});

describe('/ai-data-use — runtime evaluation section', () => {
  it('states that evaluation is deterministic', () => {
    const { container } = render(<AiDataUsePage />);
    expect(container.textContent).toContain('deterministic');
  });

  it('states the same inputs produce the same output', () => {
    const { container } = render(<AiDataUsePage />);
    expect(container.textContent).toContain('same inputs produce the same output');
  });

  it('states there is no model inference at evaluation time', () => {
    const { container } = render(<AiDataUsePage />);
    expect(container.textContent).toContain('no model inference at evaluation time');
  });
});

describe('/ai-data-use — limits section', () => {
  it('renders the "What AI does not do in FieldCore" heading', () => {
    const { container } = render(<AiDataUsePage />);
    expect(container.textContent).toContain('What AI does not do in FieldCore');
  });

  it('lists "Train on customer data" as something AI does not do', () => {
    const { container } = render(<AiDataUsePage />);
    expect(container.textContent).toContain('Train on customer data or decision history');
  });

  it('renders the ai-limits-list element', () => {
    const { container } = render(<AiDataUsePage />);
    expect(container.querySelector('.ai-limits-list')).toBeInTheDocument();
  });
});

describe('/ai-data-use — no prohibited claims', () => {
  it('does not name specific AI model providers', () => {
    const { container } = render(<AiDataUsePage />);
    const text = container.textContent;
    expect(text).not.toMatch(/OpenAI|Anthropic|Google|Cohere|Mistral|Llama/i);
  });

  it('does not claim SOC 2 / ISO / HIPAA compliance', () => {
    const { container } = render(<AiDataUsePage />);
    const text = container.textContent;
    expect(text).not.toMatch(/SOC.?2.*(certified|compliant)/i);
    expect(text).not.toMatch(/ISO.*certified/i);
    expect(text).not.toMatch(/HIPAA.*(compliant|certified)/i);
  });

  it('does not render instruction-text leaks', () => {
    const { container } = render(<AiDataUsePage />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
  });
});

// ── /acceptable-use ───────────────────────────────────────────────────────────

describe('/acceptable-use — renders correctly', () => {
  it('renders without throwing', () => {
    expect(() => render(<AcceptableUsePage />)).not.toThrow();
  });

  it('renders the "Acceptable Use" eyebrow', () => {
    const { container } = render(<AcceptableUsePage />);
    expect(container.textContent).toContain('Acceptable Use');
  });

  it('renders the hero headline fragment', () => {
    const { container } = render(<AcceptableUsePage />);
    expect(container.textContent).toContain('legitimate authorization');
  });
});

describe('/acceptable-use — permitted purpose section', () => {
  it('renders "What FieldCore is for" section', () => {
    const { container } = render(<AcceptableUsePage />);
    expect(container.textContent).toContain('What FieldCore is for');
  });

  it('mentions authority instruments', () => {
    const { container } = render(<AcceptableUsePage />);
    expect(container.textContent).toContain('authority instruments');
  });
});

describe('/acceptable-use — prohibited uses section', () => {
  it('renders the "What is not permitted" heading', () => {
    const { container } = render(<AcceptableUsePage />);
    expect(container.textContent).toContain('What is not permitted');
  });

  it('renders the au-prohibited-list element', () => {
    const { container } = render(<AcceptableUsePage />);
    expect(container.querySelector('.au-prohibited-list')).toBeInTheDocument();
  });

  it('lists fabricated Authority Instruments as prohibited', () => {
    const { container } = render(<AcceptableUsePage />);
    expect(container.textContent).toContain('fabricated');
  });

  it('lists circumventing human verification as prohibited', () => {
    const { container } = render(<AcceptableUsePage />);
    expect(container.textContent).toContain('human verification requirement');
  });
});

describe('/acceptable-use — Terms reference removed', () => {
  it('does not link to /terms (unpublished)', () => {
    const { container } = render(<AcceptableUsePage />);
    expect(container.querySelector('a[href="/terms"]')).not.toBeInTheDocument();
  });

  it('renders no "Terms of Service" text', () => {
    const { container } = render(<AcceptableUsePage />);
    expect(container.textContent).not.toContain('Terms of Service');
  });

  it('links to /contact', () => {
    const { container } = render(<AcceptableUsePage />);
    expect(container.querySelector('a[href="/contact"]')).toBeInTheDocument();
  });
});

describe('/acceptable-use — no prohibited content', () => {
  it('renders no enforcement/monitoring/suspension/remedy language', () => {
    const { container } = render(<AcceptableUsePage />);
    const text = container.textContent;
    expect(text).not.toMatch(/we will suspend|we may suspend|account termination without notice/i);
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<AcceptableUsePage />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
  });
});

// ── /security-reporting ───────────────────────────────────────────────────────

describe('/security-reporting — renders correctly', () => {
  it('renders without throwing', () => {
    expect(() => render(<SecurityReportingPage />)).not.toThrow();
  });

  it('renders the "Security Reporting" eyebrow', () => {
    const { container } = render(<SecurityReportingPage />);
    expect(container.textContent).toContain('Security Reporting');
  });

  it('renders the hero headline fragments', () => {
    const { container } = render(<SecurityReportingPage />);
    expect(container.textContent).toContain('Report a potential');
    expect(container.textContent).toContain('security vulnerability.');
  });
});

describe('/security-reporting — what to report section', () => {
  it('renders authentication or authorization bypass in scope', () => {
    const { container } = render(<SecurityReportingPage />);
    expect(container.textContent).toContain('Authentication or authorization bypass');
  });

  it('renders injection vulnerabilities in scope', () => {
    const { container } = render(<SecurityReportingPage />);
    expect(container.textContent).toContain('Injection vulnerabilities');
  });
});

describe('/security-reporting — how to report section', () => {
  it('renders the sr-how-list element', () => {
    const { container } = render(<SecurityReportingPage />);
    expect(container.querySelector('.sr-how-list')).toBeInTheDocument();
  });

  it('provides hello@getfieldcore.com as contact email', () => {
    const { container } = render(<SecurityReportingPage />);
    expect(container.querySelector('a[href="mailto:hello@getfieldcore.com"]')).toBeInTheDocument();
  });

  it('provides a link to /contact', () => {
    const { container } = render(<SecurityReportingPage />);
    expect(container.querySelector('a[href="/contact"]')).toBeInTheDocument();
  });
});

describe('/security-reporting — responsible disclosure section', () => {
  it('asks for reasonable time to investigate', () => {
    const { container } = render(<SecurityReportingPage />);
    expect(container.textContent).toContain('reasonable time to investigate');
  });

  it('renders the sr-disclosure-note element', () => {
    const { container } = render(<SecurityReportingPage />);
    expect(container.querySelector('.sr-disclosure-note')).toBeInTheDocument();
  });
});

describe('/security-reporting — no prohibited claims', () => {
  it('does not promise a bounty reward', () => {
    const { container } = render(<SecurityReportingPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/you will receive.*reward|earn a bounty|we will pay you/i);
  });

  it('does not promise a response SLA or timeline', () => {
    const { container } = render(<SecurityReportingPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/respond within \d+ (hours?|days?|business days?)/i);
    expect(text).not.toMatch(/\d+[-–]day disclosure/i);
  });

  it('does not grant formal safe harbor', () => {
    const { container } = render(<SecurityReportingPage />);
    const text = container.textContent;
    expect(text).not.toMatch(/safe harbor|legal protection|we will not prosecute/i);
  });

  it('mentions it does not currently operate a formal bug bounty program', () => {
    const { container } = render(<SecurityReportingPage />);
    expect(container.textContent).toContain('does not currently operate a formal bug bounty program');
  });

  it('renders no instruction-text leaks', () => {
    const { container } = render(<SecurityReportingPage />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('this prompt');
  });
});

// ── Shared assurance data ─────────────────────────────────────────────────────

describe('Shared assurance data — ASSURANCE_STATUS_ITEMS', () => {
  it('exports exactly 5 items', () => {
    expect(ASSURANCE_STATUS_ITEMS.length).toBe(5);
  });

  it('item 01 is SOC 2 Type II with status Planned', () => {
    const item = ASSURANCE_STATUS_ITEMS.find(i => i.num === '01');
    expect(item.name).toBe('SOC 2 Type II');
    expect(item.status).toBe('Planned');
  });

  it('item 02 is ISO/IEC 27001 with status Planned', () => {
    const item = ASSURANCE_STATUS_ITEMS.find(i => i.num === '02');
    expect(item.name).toBe('ISO/IEC 27001');
    expect(item.status).toBe('Planned');
  });

  it('item 05 is GDPR readiness with status "Planned when applicable"', () => {
    const item = ASSURANCE_STATUS_ITEMS.find(i => i.num === '05');
    expect(item.name).toBe('GDPR readiness');
    expect(item.status).toBe('Planned when applicable');
  });

  it('all items have num, glyph, name, status, desc fields', () => {
    ASSURANCE_STATUS_ITEMS.forEach(item => {
      expect(item.num).toBeTruthy();
      expect(item.glyph).toBeTruthy();
      expect(item.name).toBeTruthy();
      expect(item.status).toBeTruthy();
      expect(item.desc).toBeTruthy();
    });
  });

  it('no item claims certification or compliance', () => {
    ASSURANCE_STATUS_ITEMS.forEach(item => {
      expect(item.status).not.toMatch(/certified|compliant|achieved|complete/i);
    });
  });
});

// ── Footer — Trust & Legal column ─────────────────────────────────────────────

describe('Footer — Trust & Legal column', () => {
  it('renders /trust link', () => {
    const { container } = render(<Footer />);
    expect(container.querySelector('a[href="/trust"]')).toBeInTheDocument();
  });

  it('renders /ai-data-use link', () => {
    const { container } = render(<Footer />);
    expect(container.querySelector('a[href="/ai-data-use"]')).toBeInTheDocument();
  });

  it('renders /acceptable-use link', () => {
    const { container } = render(<Footer />);
    expect(container.querySelector('a[href="/acceptable-use"]')).toBeInTheDocument();
  });

  it('renders /security-reporting link', () => {
    const { container } = render(<Footer />);
    expect(container.querySelector('a[href="/security-reporting"]')).toBeInTheDocument();
  });

  it('renders /developers link (moved into Trust & Legal column)', () => {
    const { container } = render(<Footer />);
    expect(container.querySelector('a[href="/developers"]')).toBeInTheDocument();
  });

  it('Trust & Legal column title is visible', () => {
    const { container } = render(<Footer />);
    const cols = Array.from(container.querySelectorAll('.footer-col'));
    expect(cols.some(c => c.textContent.includes('Trust') && c.textContent.includes('Legal'))).toBe(true);
  });
});

// ── Sitemap — Phase 2 routes ──────────────────────────────────────────────────

describe('Sitemap — Phase 2 trust routes', () => {
  function getUrls() {
    return sitemap().map(e => e.url);
  }

  it('includes /trust', () => {
    expect(getUrls().some(u => u.endsWith('/trust'))).toBe(true);
  });

  it('includes /ai-data-use', () => {
    expect(getUrls().some(u => u.endsWith('/ai-data-use'))).toBe(true);
  });

  it('includes /acceptable-use', () => {
    expect(getUrls().some(u => u.endsWith('/acceptable-use'))).toBe(true);
  });

  it('includes /security-reporting', () => {
    expect(getUrls().some(u => u.endsWith('/security-reporting'))).toBe(true);
  });

  it('does not include /subprocessors', () => {
    expect(getUrls().every(u => !u.endsWith('/subprocessors'))).toBe(true);
  });

  it('does not include /dpa', () => {
    expect(getUrls().every(u => !u.endsWith('/dpa'))).toBe(true);
  });
});
