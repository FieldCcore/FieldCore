import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import FinalCTA from '@/components/FinalCTA';

// ── Mocks ─────────────────────────────────────────────────────────────────────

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

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('Section 18 — FinalCTA', () => {

  describe('Render', () => {
    it('renders the section with id final-cta', () => {
      render(<FinalCTA />);
      expect(document.getElementById('final-cta')).toBeTruthy();
    });

    it('section is labelled by fin-heading', () => {
      render(<FinalCTA />);
      const section = document.getElementById('final-cta');
      expect(section.getAttribute('aria-labelledby')).toBe('fin-heading');
      expect(document.getElementById('fin-heading')).toBeTruthy();
    });

    it('headline is an h2 element', () => {
      render(<FinalCTA />);
      expect(document.getElementById('fin-heading').tagName).toBe('H2');
    });

    it('renders the eyebrow "Authorization infrastructure"', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).toContain('Authorization infrastructure');
    });

    it('renders the first headline line', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).toContain('Make authorization explicit.');
    });

    it('renders the second headline line', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).toContain('Before the action happens.');
    });

    it('renders the supporting copy', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).toContain(
        'FieldCore gives institutions a controlled way to evaluate whether a specific'
      );
    });

    it('renders the primary CTA', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).toContain('Discuss your authorization use case');
    });

    it('renders the secondary CTA', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).toContain('See how FieldCore works');
    });

    it('renders the closing line — first sentence', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).toContain('Identity establishes who someone is.');
    });

    it('renders the closing line — second sentence', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).toContain(
        'FieldCore evaluates whether they are authorized to act.'
      );
    });

    it('the h2 contains exactly two span lines', () => {
      render(<FinalCTA />);
      const h2 = document.getElementById('fin-heading');
      expect(h2.querySelectorAll('.fin-h2-line').length).toBe(2);
    });
  });

  describe('CTA destinations', () => {
    it('primary CTA label matches Section 16 exactly', () => {
      render(<FinalCTA />);
      const link = screen.getByText('Discuss your authorization use case');
      expect(link.textContent.trim()).toBe('Discuss your authorization use case');
    });

    it('primary CTA href matches Section 16 href (/contact)', () => {
      render(<FinalCTA />);
      const link = screen.getByText('Discuss your authorization use case').closest('a');
      expect(link.getAttribute('href')).toBe('/contact');
    });

    it('secondary CTA label is "See how FieldCore works"', () => {
      render(<FinalCTA />);
      const link = screen.getByText('See how FieldCore works');
      expect(link.textContent.trim()).toBe('See how FieldCore works');
    });

    it('secondary CTA links to #how-it-works (Section 4 anchor)', () => {
      render(<FinalCTA />);
      const link = screen.getByText('See how FieldCore works').closest('a');
      expect(link.getAttribute('href')).toBe('#how-it-works');
    });

    it('the CTA group has role=group and aria-label', () => {
      render(<FinalCTA />);
      const group = document.querySelector('[role="group"]');
      expect(group).toBeTruthy();
      expect(group.getAttribute('aria-label')).toBe('Next steps');
    });
  });

  describe('Copy accuracy — evaluate / not determine', () => {
    it('supporting copy contains "evaluate"', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).toContain('evaluate');
    });

    it('closing line contains "evaluates"', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).toContain('evaluates');
    });

    it('does not contain "determine"', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).not.toMatch(/\bdetermine\b/i);
    });

    it('does not contain "determines"', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).not.toMatch(/\bdetermines\b/i);
    });

    it('does not contain "determining"', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).not.toMatch(/\bdetermining\b/i);
    });
  });

  describe('No forbidden content', () => {
    it('renders no form element', () => {
      const { container } = render(<FinalCTA />);
      expect(container.querySelector('form')).toBeNull();
    });

    it('renders no input element', () => {
      const { container } = render(<FinalCTA />);
      expect(container.querySelector('input')).toBeNull();
    });

    it('does not render "Request an enterprise demo"', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).not.toContain('Request an enterprise demo');
    });

    it('does not render Part 8 forbidden phrases', () => {
      const { container } = render(<FinalCTA />);
      const text = container.textContent.toLowerCase();
      expect(text).not.toContain('trusted by');
      expect(text).not.toContain('industry-leading');
      expect(text).not.toContain('market-leading');
      expect(text).not.toContain('production-proven');
      expect(text).not.toContain('deployed across');
      expect(text).not.toContain('used by leading');
      expect(text).not.toContain('certified');
      expect(text).not.toContain('soc 2');
      expect(text).not.toContain('hipaa');
      expect(text).not.toContain('guaranteed');
      expect(text).not.toContain('seamless');
      expect(text).not.toContain('effortless');
      expect(text).not.toContain('plug-and-play');
      expect(text).not.toContain('deploy in days');
      expect(text).not.toContain('integrate in minutes');
      expect(text).not.toContain('start free');
      expect(text).not.toContain('try now');
      expect(text).not.toContain('limited availability');
      expect(text).not.toContain('get started today');
      expect(text).not.toContain('spots available');
    });

    it('contains no dollar prices or fake metrics', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).not.toMatch(/\$\d/);
    });
  });

  describe('Instruction-leak safety', () => {
    it('renders no instruction text', () => {
      const { container } = render(<FinalCTA />);
      const text = container.textContent;
      expect(text).not.toContain('HARD RULES');
      expect(text).not.toContain('Do NOT');
      expect(text).not.toContain('source of truth');
      expect(text).not.toContain('Part 3');
      expect(text).not.toContain('Wording rule');
      expect(text).not.toContain('BLOCKING');
      expect(text).not.toContain('claim safety');
      expect(text).not.toContain('Section 18 should');
      expect(text).not.toContain('this prompt');
    });
  });

  describe('Animation — initial state', () => {
    it('fin-field is not settled initially', () => {
      render(<FinalCTA />);
      expect(document.querySelector('.fin-field').classList.contains('fin-field--on')).toBe(false);
    });

    it('eyebrow is not visible initially', () => {
      render(<FinalCTA />);
      expect(document.querySelector('.fin-eyebrow').classList.contains('fin-eyebrow--on')).toBe(false);
    });

    it('h2 lines are not visible initially', () => {
      render(<FinalCTA />);
      document.querySelectorAll('.fin-h2-line').forEach(line => {
        expect(line.classList.contains('fin-h2-line--on')).toBe(false);
      });
    });

    it('support copy is not visible initially', () => {
      render(<FinalCTA />);
      expect(document.querySelector('.fin-support').classList.contains('fin-support--on')).toBe(false);
    });

    it('CTA row is not visible initially', () => {
      render(<FinalCTA />);
      expect(document.querySelector('.fin-ctas').classList.contains('fin-ctas--on')).toBe(false);
    });

    it('closing line is not visible initially', () => {
      render(<FinalCTA />);
      expect(document.querySelector('.fin-closing').classList.contains('fin-closing--on')).toBe(false);
    });
  });

  describe('Animation — after intersection', () => {
    it('fin-field settles after intersection', async () => {
      render(<FinalCTA />);
      await triggerIntersection();
      expect(document.querySelector('.fin-field').classList.contains('fin-field--on')).toBe(true);
    });

    it('eyebrow appears after intersection', async () => {
      render(<FinalCTA />);
      await triggerIntersection();
      expect(document.querySelector('.fin-eyebrow').classList.contains('fin-eyebrow--on')).toBe(true);
    });

    it('both h2 lines appear after intersection', async () => {
      render(<FinalCTA />);
      await triggerIntersection();
      const lines = document.querySelectorAll('.fin-h2-line');
      expect(lines.length).toBe(2);
      lines.forEach(line => {
        expect(line.classList.contains('fin-h2-line--on')).toBe(true);
      });
    });

    it('supporting copy appears after intersection', async () => {
      render(<FinalCTA />);
      await triggerIntersection();
      expect(document.querySelector('.fin-support').classList.contains('fin-support--on')).toBe(true);
    });

    it('CTA row appears after intersection', async () => {
      render(<FinalCTA />);
      await triggerIntersection();
      expect(document.querySelector('.fin-ctas').classList.contains('fin-ctas--on')).toBe(true);
    });

    it('secondary CTA appears after intersection', async () => {
      render(<FinalCTA />);
      await triggerIntersection();
      expect(document.querySelector('.fin-cta-text').classList.contains('fin-cta-text--on')).toBe(true);
    });

    it('closing line appears after intersection', async () => {
      render(<FinalCTA />);
      await triggerIntersection();
      expect(document.querySelector('.fin-closing').classList.contains('fin-closing--on')).toBe(true);
    });

    it('animation fires only once (firedRef guard)', async () => {
      render(<FinalCTA />);
      await triggerIntersection();
      const initialClass = document.querySelector('.fin-field').className;
      await triggerIntersection();
      expect(document.querySelector('.fin-field').className).toBe(initialClass);
    });
  });

  describe('Reduced motion — content is fully present', () => {
    it('all content is in the DOM regardless of animation state', () => {
      const { container } = render(<FinalCTA />);
      expect(container.textContent).toContain('Authorization infrastructure');
      expect(container.textContent).toContain('Make authorization explicit.');
      expect(container.textContent).toContain('Before the action happens.');
      expect(container.textContent).toContain('evaluate whether a specific actor');
      expect(container.textContent).toContain('Discuss your authorization use case');
      expect(container.textContent).toContain('See how FieldCore works');
      expect(container.textContent).toContain('Identity establishes who someone is.');
      expect(container.textContent).toContain('FieldCore evaluates whether they are authorized to act.');
    });
  });

  describe('Accessibility', () => {
    it('primary CTA is an anchor element', () => {
      render(<FinalCTA />);
      const link = screen.getByText('Discuss your authorization use case');
      expect(link.tagName).toBe('A');
    });

    it('secondary CTA is an anchor element', () => {
      render(<FinalCTA />);
      const link = screen.getByText('See how FieldCore works');
      expect(link.tagName).toBe('A');
    });

    it('section has aria-labelledby pointing to the h2', () => {
      render(<FinalCTA />);
      const section = document.getElementById('final-cta');
      const headingId = section.getAttribute('aria-labelledby');
      const heading = document.getElementById(headingId);
      expect(heading.tagName).toBe('H2');
    });
  });
});
