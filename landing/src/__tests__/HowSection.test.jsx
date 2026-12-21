/**
 * HowSection — direct-click synchronization tests.
 *
 * Covers:
 *  - All 6 stage nav buttons render
 *  - Clicking each button immediately sets the correct active stage (nav + vis)
 *  - data-stage-active stays in sync between nav item and vis panel
 *  - Non-adjacent jumps (intake→canonicalize, prove→extract)
 *  - Exactly one nav item and one vis panel active at all times
 *  - Natural scroll updates active stage (scroll event + rAF)
 *  - Scroll is blocked during programmatic nav lock
 *  - All narrative steps carry data-stage attributes
 *  - No instruction-text leaks
 */
import { render, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom';

// ── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('next/link', () => ({
  default: ({ href, children, className, style, role, 'aria-label': ariaLabel }) => (
    <a href={href} className={className} style={style} role={role} aria-label={ariaLabel}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  usePathname:     vi.fn(() => '/'),
  useRouter:       vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

beforeEach(() => {
  // rAF: run callback immediately so scroll tracking is synchronous in tests
  window.requestAnimationFrame = vi.fn(fn => { fn(0); return 0; });
  window.cancelAnimationFrame  = vi.fn();

  window.IntersectionObserver = vi.fn().mockImplementation(cb => ({
    callback: cb, observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn(),
  }));

  window.matchMedia = vi.fn().mockImplementation(query => ({
    matches: false, media: query, onchange: null,
    addListener: vi.fn(), removeListener: vi.fn(),
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));

  window.scrollTo = vi.fn();
  window.scrollY  = 0;
});

afterEach(() => {
  vi.clearAllMocks();
});

// ── Import ────────────────────────────────────────────────────────────────────

import How from '@/components/How';

// ── Constants ────────────────────────────────────────────────────────────────

const STAGE_IDS    = ['intake', 'extract', 'verify', 'canonicalize', 'evaluate', 'prove'];
const STAGE_LABELS = ['Intake', 'Extract', 'Verify', 'Canonicalize', 'Evaluate', 'Prove'];

// ── Helpers ───────────────────────────────────────────────────────────────────

function activeNavStage(container) {
  return container.querySelector('.how-nav-item[data-stage-active="true"]')?.dataset.stage ?? null;
}

function activeVisStage(container) {
  return container.querySelector('.how-vis-panel[data-stage-active="true"]')?.dataset.stage ?? null;
}

function clickStageBtn(container, stageId) {
  const btn = container.querySelector(`.how-nav-item[data-stage="${stageId}"] .how-nav-btn`);
  expect(btn).toBeInTheDocument();
  fireEvent.click(btn);
}

/**
 * Simulate a scroll event where targetStageId's step element has top <= 80
 * (the active threshold) and all later steps have top > 80.
 */
function simulateScrollToStage(container, targetStageId) {
  const stageIndex = STAGE_IDS.indexOf(targetStageId);
  // Make steps up to and including targetStageId return top <= 80,
  // later steps return top > 80
  const stepEls = container.querySelectorAll('[data-step-id]');
  stepEls.forEach((el, i) => {
    const stageId = STAGE_IDS[i];
    el.getBoundingClientRect = vi.fn(() => ({
      top: i <= stageIndex ? 50 - (stageIndex - i) * 600 : 300 + (i - stageIndex) * 600,
      bottom: 0, left: 0, right: 0, width: 0, height: 600,
    }));
  });
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('HowSection — rendering', () => {
  it('renders all 6 step labels in the nav', () => {
    const { container } = render(<How />);
    const nav = container.querySelector('.how-nav');
    STAGE_LABELS.forEach(label => expect(nav.textContent).toContain(label));
  });

  it('renders 6 nav items each with a data-stage attribute', () => {
    const { container } = render(<How />);
    STAGE_IDS.forEach(id => {
      expect(container.querySelector(`.how-nav-item[data-stage="${id}"]`)).toBeInTheDocument();
    });
  });

  it('renders 6 vis panels each with a data-stage attribute', () => {
    const { container } = render(<How />);
    STAGE_IDS.forEach(id => {
      expect(container.querySelector(`.how-vis-panel[data-stage="${id}"]`)).toBeInTheDocument();
    });
  });

  it('renders 6 narrative steps each with data-stage and data-step-id', () => {
    const { container } = render(<How />);
    STAGE_IDS.forEach(id => {
      expect(container.querySelector(`[data-step-id="${id}"][data-stage="${id}"]`)).toBeInTheDocument();
    });
  });
});

describe('HowSection — initial state', () => {
  it('starts with intake as the active nav stage', () => {
    const { container } = render(<How />);
    expect(activeNavStage(container)).toBe('intake');
  });

  it('starts with intake as the active vis panel', () => {
    const { container } = render(<How />);
    expect(activeVisStage(container)).toBe('intake');
  });

  it('starts with exactly one active nav item', () => {
    const { container } = render(<How />);
    expect(container.querySelectorAll('.how-nav-item[data-stage-active="true"]')).toHaveLength(1);
  });

  it('starts with exactly one active vis panel', () => {
    const { container } = render(<How />);
    expect(container.querySelectorAll('.how-vis-panel[data-stage-active="true"]')).toHaveLength(1);
  });
});

describe('HowSection — direct-click: all 6 buttons immediately set correct stage', () => {
  STAGE_IDS.forEach(stageId => {
    it(`clicking ${stageId} button immediately activates ${stageId} nav item`, () => {
      const { container } = render(<How />);
      clickStageBtn(container, stageId);
      expect(activeNavStage(container)).toBe(stageId);
    });

    it(`clicking ${stageId} button immediately activates ${stageId} vis panel`, () => {
      const { container } = render(<How />);
      clickStageBtn(container, stageId);
      expect(activeVisStage(container)).toBe(stageId);
    });

    it(`clicking ${stageId} button: nav active === vis panel active`, () => {
      const { container } = render(<How />);
      clickStageBtn(container, stageId);
      expect(activeNavStage(container)).toBe(activeVisStage(container));
    });
  });
});

describe('HowSection — non-adjacent jumps', () => {
  it('intake → canonicalize: nav and vis both show canonicalize', () => {
    const { container } = render(<How />);
    clickStageBtn(container, 'canonicalize');
    expect(activeNavStage(container)).toBe('canonicalize');
    expect(activeVisStage(container)).toBe('canonicalize');
  });

  it('intake → prove: nav and vis both show prove', () => {
    const { container } = render(<How />);
    clickStageBtn(container, 'prove');
    expect(activeNavStage(container)).toBe('prove');
    expect(activeVisStage(container)).toBe('prove');
  });

  it('prove → extract: nav and vis both show extract', () => {
    const { container } = render(<How />);
    clickStageBtn(container, 'prove');
    clickStageBtn(container, 'extract');
    expect(activeNavStage(container)).toBe('extract');
    expect(activeVisStage(container)).toBe('extract');
  });

  it('evaluate → verify: nav and vis both show verify', () => {
    const { container } = render(<How />);
    clickStageBtn(container, 'evaluate');
    clickStageBtn(container, 'verify');
    expect(activeNavStage(container)).toBe('verify');
    expect(activeVisStage(container)).toBe('verify');
  });

  it('full forward sweep: nav active always matches vis panel active', () => {
    const { container } = render(<How />);
    STAGE_IDS.forEach(id => {
      clickStageBtn(container, id);
      expect(activeNavStage(container)).toBe(id);
      expect(activeVisStage(container)).toBe(id);
    });
  });

  it('full reverse sweep: nav active always matches vis panel active', () => {
    const { container } = render(<How />);
    [...STAGE_IDS].reverse().forEach(id => {
      clickStageBtn(container, id);
      expect(activeNavStage(container)).toBe(id);
      expect(activeVisStage(container)).toBe(id);
    });
  });
});

describe('HowSection — exclusivity', () => {
  it('exactly one nav item is active after each click', () => {
    const { container } = render(<How />);
    STAGE_IDS.forEach(id => {
      clickStageBtn(container, id);
      expect(container.querySelectorAll('.how-nav-item[data-stage-active="true"]')).toHaveLength(1);
    });
  });

  it('exactly one vis panel is active after each click', () => {
    const { container } = render(<How />);
    STAGE_IDS.forEach(id => {
      clickStageBtn(container, id);
      expect(container.querySelectorAll('.how-vis-panel[data-stage-active="true"]')).toHaveLength(1);
    });
  });
});

describe('HowSection — scroll-based tracking (natural scroll)', () => {
  it('scroll event for extract updates active stage to extract', () => {
    const { container } = render(<How />);
    simulateScrollToStage(container, 'extract');
    expect(activeNavStage(container)).toBe('extract');
    expect(activeVisStage(container)).toBe('extract');
  });

  it('scroll event for canonicalize updates active stage to canonicalize', () => {
    const { container } = render(<How />);
    simulateScrollToStage(container, 'canonicalize');
    expect(activeNavStage(container)).toBe('canonicalize');
    expect(activeVisStage(container)).toBe('canonicalize');
  });

  it('scroll event for prove updates active stage to prove', () => {
    const { container } = render(<How />);
    simulateScrollToStage(container, 'prove');
    expect(activeNavStage(container)).toBe('prove');
    expect(activeVisStage(container)).toBe('prove');
  });

  it('scrolling forward through all stages updates each in turn', () => {
    const { container } = render(<How />);
    STAGE_IDS.forEach(id => {
      simulateScrollToStage(container, id);
      expect(activeNavStage(container)).toBe(id);
    });
  });

  it('scroll does not update active stage while programmatic nav lock is active', () => {
    const { container } = render(<How />);

    // Click evaluate — sets lock + immediately sets evaluate active
    clickStageBtn(container, 'evaluate');
    expect(activeNavStage(container)).toBe('evaluate');

    // Simulate scroll event that would normally set 'intake' active
    simulateScrollToStage(container, 'intake');

    // Lock is active — evaluate should still be shown
    expect(activeNavStage(container)).toBe('evaluate');
  });

  it('nav and vis panel stay in sync after natural scroll', () => {
    const { container } = render(<How />);
    STAGE_IDS.forEach(id => {
      simulateScrollToStage(container, id);
      expect(activeNavStage(container)).toBe(activeVisStage(container));
    });
  });
});

describe('HowSection — no instruction-text leaks', () => {
  it('renders no HARD RULES, Do NOT, or WAVE text', () => {
    const { container } = render(<How />);
    const text = container.textContent;
    expect(text).not.toContain('HARD RULES');
    expect(text).not.toContain('Do NOT');
    expect(text).not.toContain('WAVE 1');
  });
});
