import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import CommercialModel from '@/components/CommercialModel';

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
const observeMock   = vi.fn();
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

// ── Tests ────────────────────────────────────────────────────────────────────

describe('CommercialModel', () => {

  it('renders the section with correct id', () => {
    render(<CommercialModel />);
    expect(document.getElementById('commercial-model')).toBeTruthy();
  });

  it('renders the eyebrow text', () => {
    render(<CommercialModel />);
    expect(screen.getByText('Commercial model')).toBeTruthy();
  });

  it('renders the headline', () => {
    render(<CommercialModel />);
    const h2 = screen.getByRole('heading', { level: 2 });
    expect(h2.textContent).toContain('Pricing follows the authorization problem');
    expect(h2.textContent).toContain('Not the number of seats');
  });

  it('renders the supporting copy', () => {
    render(<CommercialModel />);
    expect(
      screen.getByText(/FieldCore is designed for institution-level deployment/i)
    ).toBeTruthy();
  });

  it('renders the model-label', () => {
    render(<CommercialModel />);
    expect(screen.getByText('How commercial scope is defined')).toBeTruthy();
  });

  describe('Scope factors', () => {
    it('renders all five factor labels', () => {
      render(<CommercialModel />);
      expect(screen.getByText('Authorization use case')).toBeTruthy();
      // 'Institutional scope' also appears as an agreement concept — expect at least 2
      expect(screen.getAllByText('Institutional scope').length).toBeGreaterThanOrEqual(2);
      // 'Evaluation activity' appears as both factor label and its first concept
      expect(screen.getAllByText('Evaluation activity').length).toBeGreaterThanOrEqual(2);
      expect(screen.getByText('Implementation requirements')).toBeTruthy();
      expect(screen.getByText('Operating requirements')).toBeTruthy();
    });

    it('renders all five factor numbers', () => {
      render(<CommercialModel />);
      ['01', '02', '03', '04', '05'].forEach(n => {
        expect(screen.getByText(n)).toBeTruthy();
      });
    });

    it('renders factor statements', () => {
      render(<CommercialModel />);
      expect(
        screen.getByText(/The commercial scope begins with the consequential action/i)
      ).toBeTruthy();
      expect(
        screen.getByText(/Commercial structure can reflect how broadly the authorization model/i)
      ).toBeTruthy();
      expect(
        screen.getByText(/Authorization activity may inform commercial structure/i)
      ).toBeTruthy();
      expect(
        screen.getByText(/The systems, authority model, policy context/i)
      ).toBeTruthy();
      expect(
        screen.getByText(/Commercial terms can reflect the operational requirements/i)
      ).toBeTruthy();
    });

    it('renders scope concepts including Decision boundary', () => {
      render(<CommercialModel />);
      expect(screen.getByText('Decision boundary')).toBeTruthy();
      // 'Authorization boundary' appears both as an origin label and a factor concept
      expect(screen.getAllByText('Authorization boundary').length).toBeGreaterThanOrEqual(2);
      expect(screen.getByText('Operational criticality')).toBeTruthy();
    });
  });

  describe('Enterprise agreement', () => {
    it('renders the Enterprise agreement tag', () => {
      render(<CommercialModel />);
      expect(screen.getByText('Enterprise agreement')).toBeTruthy();
    });

    it('renders the agreement sub-copy', () => {
      render(<CommercialModel />);
      expect(
        screen.getByText(/Commercial terms are defined around the institution/i)
      ).toBeTruthy();
    });

    it('renders all four agreement concept labels', () => {
      render(<CommercialModel />);
      expect(screen.getByText('Authorization scope')).toBeTruthy();
      // 'Institutional scope' also appears as a factor label — expect at least 2
      expect(screen.getAllByText('Institutional scope').length).toBeGreaterThanOrEqual(2);
      expect(screen.getByText('Commercial structure')).toBeTruthy();
      expect(screen.getByText('Expansion path')).toBeTruthy();
    });
  });

  describe('Buying strip', () => {
    it('renders the buying section label', () => {
      render(<CommercialModel />);
      expect(screen.getByText('What the institution is buying')).toBeTruthy();
    });

    it('renders the buying primary statement', () => {
      render(<CommercialModel />);
      expect(
        screen.getByText('A governed authorization capability around consequential actions.')
      ).toBeTruthy();
    });

    it('renders all four buying concepts', () => {
      render(<CommercialModel />);
      expect(screen.getByText('Authority model')).toBeTruthy();
      expect(screen.getByText('Deterministic evaluation')).toBeTruthy();
      expect(screen.getByText('Decision evidence')).toBeTruthy();
      expect(screen.getByText('Institutional control')).toBeTruthy();
    });
  });

  describe('Closing and CTA', () => {
    it('renders the closing lead sentence', () => {
      render(<CommercialModel />);
      expect(
        screen.getByText('The commercial model follows the authorization boundary.')
      ).toBeTruthy();
    });

    it('renders the closing sub-copy', () => {
      render(<CommercialModel />);
      expect(
        screen.getByText(/Start with the actions that matter most/i)
      ).toBeTruthy();
    });

    it('primary CTA links to /contact', () => {
      render(<CommercialModel />);
      const cta = screen.getByText('Discuss your authorization use case');
      expect(cta.closest('a').getAttribute('href')).toBe('/contact');
    });

    it('primary CTA has btn btn-sand btn-lg classes', () => {
      render(<CommercialModel />);
      const cta = screen.getByText('Discuss your authorization use case');
      expect(cta.closest('a').className).toContain('btn');
      expect(cta.closest('a').className).toContain('btn-sand');
      expect(cta.closest('a').className).toContain('btn-lg');
    });

    it('secondary link points to #how-it-works', () => {
      render(<CommercialModel />);
      const link = screen.getByText('See how FieldCore works');
      expect(link.closest('a').getAttribute('href')).toBe('#how-it-works');
    });
  });

  describe('Claim safety', () => {
    it('does not contain dollar amounts', () => {
      const { container } = render(<CommercialModel />);
      expect(container.textContent).not.toMatch(/\$\d/);
    });

    it('does not contain SaaS tier names', () => {
      const { container } = render(<CommercialModel />);
      const text = container.textContent.toLowerCase();
      expect(text).not.toContain('starter');
      expect(text).not.toContain('pro plan');
      expect(text).not.toContain('enterprise tier');
      expect(text).not.toContain('per seat');
      expect(text).not.toContain('per user');
    });

    it('does not contain ROI or efficiency claims', () => {
      const { container } = render(<CommercialModel />);
      const text = container.textContent.toLowerCase();
      expect(text).not.toContain('roi');
      expect(text).not.toContain('saves');
      expect(text).not.toContain('reduce cost');
      expect(text).not.toContain('improve efficiency');
    });

    it('does not leak instruction text', () => {
      const { container } = render(<CommercialModel />);
      const text = container.textContent.toLowerCase();
      expect(text).not.toContain('part 1');
      expect(text).not.toContain('hard rules');
      expect(text).not.toContain('acceptance standard');
    });
  });

  describe('Animation', () => {
    it('header starts hidden and becomes visible after intersection', async () => {
      render(<CommercialModel />);
      const header = document.querySelector('.cm-header');
      expect(header.classList.contains('cm-header--on')).toBe(false);
      await triggerIntersection();
      expect(header.classList.contains('cm-header--on')).toBe(true);
    });

    it('all five factors become visible after intersection', async () => {
      render(<CommercialModel />);
      await triggerIntersection();
      const factors = document.querySelectorAll('.cm-factor');
      expect(factors.length).toBe(5);
      factors.forEach(f => {
        expect(f.classList.contains('cm-factor--on')).toBe(true);
      });
    });

    it('agreement block becomes visible after intersection', async () => {
      render(<CommercialModel />);
      await triggerIntersection();
      const ag = document.querySelector('.cm-agreement');
      expect(ag.classList.contains('cm-agreement--on')).toBe(true);
    });

    it('fires IntersectionObserver only once', async () => {
      render(<CommercialModel />);
      await triggerIntersection();
      const countAfterFirst = observeMock.mock.calls.length;
      await act(async () => {
        ioCallback([{ isIntersecting: true }]);
        vi.runAllTimers();
      });
      expect(observeMock.mock.calls.length).toBe(countAfterFirst);
    });
  });

  describe('Accessibility', () => {
    it('section is labelled by cm-heading', () => {
      render(<CommercialModel />);
      const section = document.getElementById('commercial-model');
      expect(section.getAttribute('aria-labelledby')).toBe('cm-heading');
      expect(document.getElementById('cm-heading')).toBeTruthy();
    });

    it('factors list has accessible label', () => {
      render(<CommercialModel />);
      const list = screen.getByRole('list', { name: 'Commercial scope dimensions' });
      expect(list).toBeTruthy();
    });

    it('enterprise agreement region has accessible label', () => {
      render(<CommercialModel />);
      const region = screen.getByRole('region', { name: 'Enterprise agreement' });
      expect(region).toBeTruthy();
    });

    it('buying region has accessible label', () => {
      render(<CommercialModel />);
      const region = screen.getByRole('region', { name: 'What the institution is buying' });
      expect(region).toBeTruthy();
    });
  });
});
