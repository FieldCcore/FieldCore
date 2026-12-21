import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import FAQ from '@/components/FAQ';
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
  usePathname: () => '/',
}));

let ioCallback;
const observeMock    = vi.fn();
const disconnectMock = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();

  window.IntersectionObserver = vi.fn((cb) => {
    ioCallback = cb;
    return { observe: observeMock, disconnect: disconnectMock };
  });

  window.matchMedia = vi.fn(() => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

async function triggerIntersection() {
  await act(async () => {
    ioCallback([{ isIntersecting: true }]);
    vi.runAllTimers();
  });
}

// ── Canonical answers (from shared data module) ───────────────────────────────

const CANONICAL_ANSWERS = FAQ_ITEMS.map(item => item.a);
const CANONICAL_QUESTIONS = FAQ_ITEMS.map(item => item.q);

// ── Tests: shared data module ─────────────────────────────────────────────────

describe('Shared FAQ data module', () => {
  it('exports exactly 12 items', () => {
    expect(FAQ_ITEMS.length).toBe(12);
  });

  it('items have id, num, q, a fields', () => {
    FAQ_ITEMS.forEach(item => {
      expect(item.id).toBeTruthy();
      expect(item.num).toBeTruthy();
      expect(item.q).toBeTruthy();
      expect(item.a).toBeTruthy();
    });
  });

  it('answer 12 uses "FieldCore describes" not "described on this page"', () => {
    const a12 = FAQ_ITEMS[11].a;
    expect(a12).toContain('FieldCore describes');
    expect(a12).not.toContain('described on this page');
  });

  it('no legacy field-service content in any answer', () => {
    const allAnswers = FAQ_ITEMS.map(i => i.a).join(' ').toLowerCase();
    expect(allAnswers).not.toMatch(/field-service|field service|technician|scheduling|dispatch|invoicing|payments|mobile detailer|hvac|plumber|electrician|landscaper|pressure washer|pool service|pest control|appliance repair/i);
  });
});

// ── Tests: FAQ homepage preview (FAQ.jsx) ─────────────────────────────────────
// FAQ.jsx is a 4-entry preview; /faq page uses FaqAccordion with all 12 entries.

describe('FAQ Section 17', () => {

  it('renders the section with correct id', () => {
    render(<FAQ />);
    expect(document.getElementById('faq')).toBeTruthy();
  });

  it('section is labelled by fq-heading', () => {
    render(<FAQ />);
    const section = document.getElementById('faq');
    expect(section.getAttribute('aria-labelledby')).toBe('fq-heading');
    expect(document.getElementById('fq-heading')).toBeTruthy();
  });

  it('renders the eyebrow', () => {
    render(<FAQ />);
    expect(screen.getByText('Frequently asked questions')).toBeTruthy();
  });

  it('renders the h2 headline', () => {
    render(<FAQ />);
    const h2 = screen.getByRole('heading', { level: 2 });
    expect(h2.textContent).toContain('The questions behind the authorization layer');
  });

  it('renders exactly 4 h3 question headings (preview mode)', () => {
    render(<FAQ />);
    const h3s = screen.getAllByRole('heading', { level: 3 });
    expect(h3s.length).toBe(4);
  });

  it('preview shows faq-01 through faq-04 in canonical order', () => {
    render(<FAQ />);
    const h3s = screen.getAllByRole('heading', { level: 3 });
    expect(h3s[0].textContent).toContain(CANONICAL_QUESTIONS[0]);
    expect(h3s[1].textContent).toContain(CANONICAL_QUESTIONS[1]);
    expect(h3s[2].textContent).toContain(CANONICAL_QUESTIONS[2]);
    expect(h3s[3].textContent).toContain(CANONICAL_QUESTIONS[3]);
  });

  it('preview shows only 4 answer panels in the DOM', () => {
    render(<FAQ />);
    const panels = document.querySelectorAll('[id^="fq-panel-faq-"]');
    expect(panels.length).toBe(4);
  });

  it('answer 01 matches canonical copy exactly', () => {
    const { container } = render(<FAQ />);
    expect(container.textContent).toContain(CANONICAL_ANSWERS[0]);
  });

  it('answer 02 matches canonical copy exactly', () => {
    const { container } = render(<FAQ />);
    expect(container.textContent).toContain(CANONICAL_ANSWERS[1]);
  });

  it('answer 03 matches canonical copy exactly', () => {
    const { container } = render(<FAQ />);
    expect(container.textContent).toContain(CANONICAL_ANSWERS[2]);
  });

  it('answer 04 matches canonical copy exactly', () => {
    const { container } = render(<FAQ />);
    expect(container.textContent).toContain(CANONICAL_ANSWERS[3]);
  });

  it('preview does not show answers 05–12', () => {
    const { container } = render(<FAQ />);
    CANONICAL_ANSWERS.slice(4).forEach(answer => {
      expect(container.textContent).not.toContain(answer);
    });
  });

  it('has a "View all frequently asked questions" link to /faq', () => {
    const { container } = render(<FAQ />);
    const link = container.querySelector('a[href="/faq"]');
    expect(link).toBeTruthy();
    expect(link.textContent).toContain('View all frequently asked questions');
  });

  describe('Default open state', () => {
    it('FAQ 01 is open by default', () => {
      render(<FAQ />);
      const btn = document.getElementById('fq-btn-faq-01');
      expect(btn.getAttribute('aria-expanded')).toBe('true');
    });

    it('FAQ 02 through 04 are closed by default', () => {
      render(<FAQ />);
      for (let i = 2; i <= 4; i++) {
        const id = `faq-${String(i).padStart(2, '0')}`;
        const btn = document.getElementById(`fq-btn-${id}`);
        expect(btn.getAttribute('aria-expanded')).toBe('false');
      }
    });
  });

  describe('Accordion toggle', () => {
    it('clicking a closed question opens it', () => {
      render(<FAQ />);
      const btn = document.getElementById('fq-btn-faq-02');
      expect(btn.getAttribute('aria-expanded')).toBe('false');
      fireEvent.click(btn);
      expect(btn.getAttribute('aria-expanded')).toBe('true');
    });

    it('clicking the open question closes it', () => {
      render(<FAQ />);
      const btn = document.getElementById('fq-btn-faq-01');
      expect(btn.getAttribute('aria-expanded')).toBe('true');
      fireEvent.click(btn);
      expect(btn.getAttribute('aria-expanded')).toBe('false');
    });

    it('single-open: opening one closes the previous', () => {
      render(<FAQ />);
      const btn03 = document.getElementById('fq-btn-faq-03');
      fireEvent.click(btn03);
      expect(btn03.getAttribute('aria-expanded')).toBe('true');
      const btn01 = document.getElementById('fq-btn-faq-01');
      expect(btn01.getAttribute('aria-expanded')).toBe('false');
    });
  });

  describe('Keyboard', () => {
    it('Enter opens a closed question', () => {
      render(<FAQ />);
      const btn = document.getElementById('fq-btn-faq-02');
      fireEvent.keyDown(btn, { key: 'Enter' });
      expect(btn.getAttribute('aria-expanded')).toBe('true');
    });

    it('Space opens a closed question', () => {
      render(<FAQ />);
      const btn = document.getElementById('fq-btn-faq-03');
      fireEvent.keyDown(btn, { key: ' ' });
      expect(btn.getAttribute('aria-expanded')).toBe('true');
    });
  });

  describe('Accessibility', () => {
    it('each h3 contains exactly one button', () => {
      render(<FAQ />);
      const h3s = screen.getAllByRole('heading', { level: 3 });
      h3s.forEach(h3 => {
        expect(h3.querySelector('button')).toBeTruthy();
      });
    });

    it('each button has aria-controls referencing its panel', () => {
      render(<FAQ />);
      for (let i = 1; i <= 4; i++) {
        const id = `faq-${String(i).padStart(2, '0')}`;
        const btn = document.getElementById(`fq-btn-${id}`);
        expect(document.getElementById(btn.getAttribute('aria-controls'))).toBeTruthy();
      }
    });

    it('each panel has aria-labelledby referencing its button', () => {
      render(<FAQ />);
      for (let i = 1; i <= 4; i++) {
        const id = `faq-${String(i).padStart(2, '0')}`;
        const panel = document.getElementById(`fq-panel-${id}`);
        expect(panel.getAttribute('aria-labelledby')).toBe(`fq-btn-${id}`);
      }
    });
  });

  describe('All 4 items visible immediately (no IO animation in preview)', () => {
    it('all 4 fq-item elements have fq-item--visible class', () => {
      render(<FAQ />);
      const items = document.querySelectorAll('.fq-item');
      expect(items.length).toBe(4);
      items.forEach(item => {
        expect(item.classList.contains('fq-item--visible')).toBe(true);
      });
    });
  });
});

// ── Tests: FaqAccordion standalone (simulates /faq page) ─────────────────────

describe('FaqAccordion (standalone, headingLevel=2)', () => {
  it('renders 12 h2 question headings', () => {
    render(<FaqAccordion headingLevel={2} idPrefix="fqp" />);
    const h2s = screen.getAllByRole('heading', { level: 2 });
    expect(h2s.length).toBe(12);
  });

  it('all items visible when no visibleCount provided', () => {
    render(<FaqAccordion headingLevel={2} idPrefix="fqp" />);
    const items = document.querySelectorAll('.fq-item');
    items.forEach(item => {
      expect(item.classList.contains('fq-item--visible')).toBe(true);
    });
  });

  it('FAQ 01 open by default in standalone mode', () => {
    render(<FaqAccordion headingLevel={2} idPrefix="fqp" />);
    const btn = document.getElementById('fqp-btn-faq-01');
    expect(btn.getAttribute('aria-expanded')).toBe('true');
  });

  it('contains all 12 canonical answers', () => {
    const { container } = render(<FaqAccordion headingLevel={2} idPrefix="fqp" />);
    CANONICAL_ANSWERS.forEach(answer => {
      expect(container.textContent).toContain(answer);
    });
  });

  it('single-open behavior in standalone mode', () => {
    render(<FaqAccordion headingLevel={2} idPrefix="fqp" />);
    const btn05 = document.getElementById('fqp-btn-faq-05');
    fireEvent.click(btn05);
    expect(btn05.getAttribute('aria-expanded')).toBe('true');
    const btn01 = document.getElementById('fqp-btn-faq-01');
    expect(btn01.getAttribute('aria-expanded')).toBe('false');
  });

  it('each h2 contains exactly one button', () => {
    render(<FaqAccordion headingLevel={2} idPrefix="fqp" />);
    const h2s = screen.getAllByRole('heading', { level: 2 });
    h2s.forEach(h => expect(h.querySelector('button')).toBeTruthy());
  });

  it('aria-controls references the matching panel', () => {
    render(<FaqAccordion headingLevel={2} idPrefix="fqp" />);
    for (let i = 1; i <= 12; i++) {
      const id = `faq-${String(i).padStart(2, '0')}`;
      const btn = document.getElementById(`fqp-btn-${id}`);
      expect(document.getElementById(btn.getAttribute('aria-controls'))).toBeTruthy();
    }
  });

  it('no legacy field-service content in rendered output', () => {
    const { container } = render(<FaqAccordion headingLevel={2} idPrefix="fqp" />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/field-service management platform|field-service businesses|mobile detailer|hvac technician|plumber|electrician|landscaper|pressure washer|pool service|pest control|appliance repair|schedule recurring|dispatch|invoicing|per user fee/i);
  });
});

// ── Claim-safety and instruction-leak tests (both places) ─────────────────────

describe('Claim safety', () => {
  it('Section 17 has no legacy field-service content', () => {
    const { container } = render(<FAQ />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toMatch(/field-service management|service business|mobile detailer|hvac technician|plumber|electrician|landscaper|pressure washer|pool service|pest control|appliance repair|schedule recurring|dispatch|per user fee/i);
  });

  it('Section 17 has no SOC 2, HIPAA, or ISO framework names', () => {
    const { container } = render(<FAQ />);
    const text = container.textContent;
    expect(text).not.toContain('SOC 2');
    expect(text).not.toContain('HIPAA');
    expect(text).not.toContain('ISO 27001');
  });

  it('Section 17 has no forbidden marketing language', () => {
    const { container } = render(<FAQ />);
    const text = container.textContent.toLowerCase();
    expect(text).not.toContain('revolutionary');
    expect(text).not.toContain('game-changing');
    expect(text).not.toContain('seamless');
    expect(text).not.toContain('effortless');
    expect(text).not.toContain('plug-and-play');
    expect(text).not.toContain('one-click');
  });

  it('Section 17 has no dollar prices', () => {
    const { container } = render(<FAQ />);
    expect(container.textContent).not.toMatch(/\$\d/);
  });
});

describe('Instruction-leak safety', () => {
  it('Section 17 does not render prompt instruction text', () => {
    const { container } = render(<FAQ />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('canonical');
    expect(text).not.toContain('legacy');
    expect(text).not.toContain('Part 4');
    expect(text).not.toContain('Note, not copy');
    expect(text).not.toContain('Answer limits');
    expect(text).not.toContain('FAQ 01');
  });

  it('FaqAccordion does not render prompt instruction text', () => {
    const { container } = render(<FaqAccordion headingLevel={2} idPrefix="fqp" />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('canonical');
    expect(text).not.toContain('legacy');
    expect(text).not.toContain('Part 4');
  });
});
