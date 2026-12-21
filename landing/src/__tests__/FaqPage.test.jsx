/**
 * Tests for the standalone /faq page.
 *
 * The Next.js page file (page.js) is a server component and cannot be rendered
 * directly in Vitest/jsdom. These tests cover the /faq page indirectly by
 * rendering FaqAccordion with headingLevel=2 and idPrefix="fqp" — the exact
 * props the page passes — and by asserting on the shared data source and
 * page metadata export.
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import FaqAccordion from '@/components/FaqAccordion';
import { FAQ_ITEMS } from '@/data/faqData';

// ── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className }) => (
    <a href={href} className={className}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/faq',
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

const CANONICAL_ANSWERS  = FAQ_ITEMS.map(item => item.a);
const CANONICAL_QUESTIONS = FAQ_ITEMS.map(item => item.q);

// Helper — render the accordion as /faq page uses it
function renderFaqPageAccordion() {
  return render(<FaqAccordion headingLevel={2} idPrefix="fqp" />);
}

// ── /faq page metadata (import is a plain JS object — no JSX render needed) ──

describe('/faq page metadata', async () => {
  it('exports authorization-focused title', async () => {
    const mod = await import('@/app/faq/page.jsx');
    expect(mod.metadata.title).toContain('Authorization Infrastructure');
    expect(mod.metadata.title).not.toMatch(/service business|scheduling|Field Service/i);
  });

  it('exports authorization-focused description', async () => {
    const mod = await import('@/app/faq/page.jsx');
    expect(mod.metadata.description).toMatch(/authorization/i);
    expect(mod.metadata.description).not.toMatch(/service business|scheduling|Field Service/i);
  });

  it('does not export legacy field-service metadata', async () => {
    const mod = await import('@/app/faq/page.jsx');
    const allMeta = JSON.stringify(mod.metadata).toLowerCase();
    expect(allMeta).not.toMatch(/field-service|technician|scheduling|dispatch|invoicing|payments|mobile detailer|hvac|plumber|electrician|landscaper/i);
  });
});

// ── /faq accordion: headingLevel=2, all items immediately visible ──────────────

describe('/faq accordion (FaqAccordion headingLevel=2)', () => {

  describe('Structure', () => {
    it('renders exactly 12 h2 headings', () => {
      renderFaqPageAccordion();
      expect(screen.getAllByRole('heading', { level: 2 }).length).toBe(12);
    });

    it('questions appear in canonical order', () => {
      renderFaqPageAccordion();
      const h2s = screen.getAllByRole('heading', { level: 2 });
      CANONICAL_QUESTIONS.forEach((q, i) => {
        expect(h2s[i].textContent).toContain(q);
      });
    });

    it('all 12 panels are in the DOM', () => {
      renderFaqPageAccordion();
      expect(document.querySelectorAll('[id^="fqp-panel-faq-"]').length).toBe(12);
    });

    it('all items are visible immediately (no stagger delay)', () => {
      renderFaqPageAccordion();
      document.querySelectorAll('.fq-item').forEach(item => {
        expect(item.classList.contains('fq-item--visible')).toBe(true);
      });
    });
  });

  describe('Answers — canonical copy', () => {
    CANONICAL_ANSWERS.forEach((answer, i) => {
      it(`answer ${String(i + 1).padStart(2, '0')} matches canonical copy exactly`, () => {
        const { container } = renderFaqPageAccordion();
        expect(container.textContent).toContain(answer);
      });
    });

    it('answer 12 uses "FieldCore describes" (shared-source wording)', () => {
      const { container } = renderFaqPageAccordion();
      expect(container.textContent).toContain('FieldCore describes');
      expect(container.textContent).not.toContain('described on this page');
    });
  });

  describe('Default open state', () => {
    it('FAQ 01 is open by default', () => {
      renderFaqPageAccordion();
      expect(document.getElementById('fqp-btn-faq-01').getAttribute('aria-expanded')).toBe('true');
    });

    it('FAQ 02–12 are closed by default', () => {
      renderFaqPageAccordion();
      for (let i = 2; i <= 12; i++) {
        const id = `faq-${String(i).padStart(2, '0')}`;
        expect(document.getElementById(`fqp-btn-${id}`).getAttribute('aria-expanded')).toBe('false');
      }
    });
  });

  describe('Accordion behavior', () => {
    it('clicking a closed question opens it', () => {
      renderFaqPageAccordion();
      const btn = document.getElementById('fqp-btn-faq-02');
      fireEvent.click(btn);
      expect(btn.getAttribute('aria-expanded')).toBe('true');
    });

    it('single-open: opening one closes the previous', () => {
      renderFaqPageAccordion();
      const btn04 = document.getElementById('fqp-btn-faq-04');
      fireEvent.click(btn04);
      expect(btn04.getAttribute('aria-expanded')).toBe('true');
      expect(document.getElementById('fqp-btn-faq-01').getAttribute('aria-expanded')).toBe('false');
    });

    it('clicking the open question closes it', () => {
      renderFaqPageAccordion();
      const btn01 = document.getElementById('fqp-btn-faq-01');
      fireEvent.click(btn01);
      expect(btn01.getAttribute('aria-expanded')).toBe('false');
    });

    it('Enter key opens a closed question', () => {
      renderFaqPageAccordion();
      const btn = document.getElementById('fqp-btn-faq-03');
      fireEvent.keyDown(btn, { key: 'Enter' });
      expect(btn.getAttribute('aria-expanded')).toBe('true');
    });

    it('Space key opens a closed question', () => {
      renderFaqPageAccordion();
      const btn = document.getElementById('fqp-btn-faq-05');
      fireEvent.keyDown(btn, { key: ' ' });
      expect(btn.getAttribute('aria-expanded')).toBe('true');
    });
  });

  describe('Accessibility', () => {
    it('each h2 contains exactly one button', () => {
      renderFaqPageAccordion();
      screen.getAllByRole('heading', { level: 2 }).forEach(h =>
        expect(h.querySelector('button')).toBeTruthy()
      );
    });

    it('each button has aria-controls referencing its panel', () => {
      renderFaqPageAccordion();
      for (let i = 1; i <= 12; i++) {
        const id = `faq-${String(i).padStart(2, '0')}`;
        const btn = document.getElementById(`fqp-btn-${id}`);
        expect(document.getElementById(btn.getAttribute('aria-controls'))).toBeTruthy();
      }
    });

    it('each panel has aria-labelledby referencing its button', () => {
      renderFaqPageAccordion();
      for (let i = 1; i <= 12; i++) {
        const id = `faq-${String(i).padStart(2, '0')}`;
        const panel = document.getElementById(`fqp-panel-${id}`);
        expect(panel.getAttribute('aria-labelledby')).toBe(`fqp-btn-${id}`);
      }
    });
  });

  describe('Legacy content absent', () => {
    it('no legacy field-service management content', () => {
      const { container } = renderFaqPageAccordion();
      const text = container.textContent.toLowerCase();
      expect(text).not.toMatch(/field-service management platform|field-service businesses|service businesses|mobile detailer|hvac technician|plumber|electrician|landscaper|pressure washer|pool service|pest control|appliance repair/i);
    });

    it('no legacy pricing', () => {
      const { container } = renderFaqPageAccordion();
      const text = container.textContent;
      expect(text).not.toContain('$49');
      expect(text).not.toContain('$99');
      expect(text).not.toContain('$199');
    });

    it('no legacy FAQ categories in h2 text', () => {
      renderFaqPageAccordion();
      const h2Texts = screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent.trim());
      expect(h2Texts).not.toContain('Features');
      expect(h2Texts).not.toContain('General');
      expect(h2Texts).not.toContain('Plans & Pricing');
      expect(h2Texts).not.toContain('Getting Started');
    });

    it('no instruction text', () => {
      const { container } = renderFaqPageAccordion();
      const text = container.textContent;
      expect(text).not.toContain('Do NOT');
      expect(text).not.toContain('Note, not copy');
      expect(text).not.toContain('Part 4');
    });
  });
});

// ── Structural parity: both places use same data ──────────────────────────────

describe('Section 17 and /faq share the same data', () => {
  it('FAQ_ITEMS has exactly 12 entries', () => {
    expect(FAQ_ITEMS.length).toBe(12);
  });

  it('same module export used by both places', () => {
    // FAQ.jsx imports FAQ_ITEMS; FaqAccordion.jsx imports FAQ_ITEMS.
    // Rendering FaqAccordion with either idPrefix yields the same questions.
    const { container: c1 } = render(<FaqAccordion headingLevel={3} idPrefix="fq" />);
    const { container: c2 } = render(<FaqAccordion headingLevel={2} idPrefix="fqp" />);

    const q1s = Array.from(c1.querySelectorAll('.fq-q-text')).map(el => el.textContent);
    const q2s = Array.from(c2.querySelectorAll('.fq-q-text')).map(el => el.textContent);
    expect(q1s).toEqual(q2s);
  });
});
