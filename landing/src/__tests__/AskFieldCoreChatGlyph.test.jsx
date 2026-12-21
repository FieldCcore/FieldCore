/**
 * Ask About FieldCore — Chat Glyph + Tooltip Removal tests.
 *
 * Covers:
 *  1. Conversation glyph exists in registry with correct construction
 *  2. Conversation glyph uses currentColor only — no hard-coded colors
 *  3. Conversation glyph has no SVG <title> element
 *  4. Launcher renders the conversation glyph (not signal)
 *  5. Launcher is icon-only; label span is present but hidden (aria-hidden)
 *  6. Launcher has accessible name "Open Ask About FieldCore"
 *  7. Launcher button has no title attribute (no hover tooltip)
 *  8. Open launcher has accessible name "Ask About FieldCore — close assistant"
 *  9. Signal glyph is unchanged (still in registry, artwork intact)
 * 10. Signal glyph is NOT used in the launcher
 * 11. No instruction text from the task prompt rendered anywhere
 * 12. Ask About FieldCore panel header uses conversation glyph when open
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom';
import FieldCoreGlyph, { GLYPH_REGISTRY } from '@/components/FieldCoreGlyph';
import AskFieldCore from '@/components/AskFieldCore';

vi.mock('next/link', () => ({
  default: ({ href, children, className, onClick, ...rest }) => (
    <a href={href} className={className} onClick={onClick} {...rest}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  usePathname:     vi.fn(() => '/'),
  useRouter:       vi.fn(() => ({ push: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

vi.mock('@/lib/askPacingConfig', () => ({
  THINKING_MIN_MS:       0,
  THINKING_MIN_SHORT_MS: 0,
  REVEAL_MAX_MS:         3000,
  REVEAL_MS_PER_WORD:    25,
  TOTAL_MAX_MS:          15000,
}));

beforeEach(() => {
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
  window.requestAnimationFrame = vi.fn(fn => { fn(0); return 0; });
  window.cancelAnimationFrame  = vi.fn();
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

// ─────────────────────────────────────────────────────────────────────────────
// 1 — Conversation glyph: registry construction
// ─────────────────────────────────────────────────────────────────────────────

describe('1 — Conversation glyph in registry', () => {
  it('exists in GLYPH_REGISTRY', () => {
    expect(GLYPH_REGISTRY['conversation']).toBeTruthy();
  });

  it('renders an SVG with viewBox="0 0 24 24"', () => {
    const { container } = render(<FieldCoreGlyph name="conversation" />);
    expect(container.querySelector('svg').getAttribute('viewBox')).toBe('0 0 24 24');
  });

  it('SVG has strokeWidth="1.5"', () => {
    const { container } = render(<FieldCoreGlyph name="conversation" />);
    expect(container.querySelector('svg').getAttribute('stroke-width')).toBe('1.5');
  });

  it('SVG has strokeLinecap="round"', () => {
    const { container } = render(<FieldCoreGlyph name="conversation" />);
    expect(container.querySelector('svg').getAttribute('stroke-linecap')).toBe('round');
  });

  it('SVG has strokeLinejoin="round"', () => {
    const { container } = render(<FieldCoreGlyph name="conversation" />);
    expect(container.querySelector('svg').getAttribute('stroke-linejoin')).toBe('round');
  });

  it('SVG root fill="none"', () => {
    const { container } = render(<FieldCoreGlyph name="conversation" />);
    expect(container.querySelector('svg').getAttribute('fill')).toBe('none');
  });

  it('SVG root stroke="currentColor"', () => {
    const { container } = render(<FieldCoreGlyph name="conversation" />);
    expect(container.querySelector('svg').getAttribute('stroke')).toBe('currentColor');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2 — currentColor only: no hard-coded color values
// ─────────────────────────────────────────────────────────────────────────────

describe('2 — Conversation glyph uses currentColor only', () => {
  it('has no hard-coded hex color attributes', () => {
    const { container } = render(<FieldCoreGlyph name="conversation" />);
    const html = container.innerHTML;
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
  });

  it('has no rgb() color attributes', () => {
    const { container } = render(<FieldCoreGlyph name="conversation" />);
    expect(container.innerHTML).not.toMatch(/rgb\s*\(/i);
  });

  it('has no named color values (red, blue, black, white, etc.)', () => {
    const { container } = render(<FieldCoreGlyph name="conversation" />);
    const nonCurrentColorValues = container.innerHTML.match(/(?:fill|stroke)="(?!none|currentColor)[^"]+"/g);
    expect(nonCurrentColorValues).toBeNull();
  });

  it('any fill attributes are "currentColor" or "none"', () => {
    const { container } = render(<FieldCoreGlyph name="conversation" />);
    const fills = Array.from(container.querySelectorAll('[fill]')).map(el => el.getAttribute('fill'));
    fills.forEach(f => {
      expect(['currentColor', 'none']).toContain(f);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3 — No SVG <title> in conversation glyph
// ─────────────────────────────────────────────────────────────────────────────

describe('3 — No SVG <title> element', () => {
  it('conversation glyph has no <title> element', () => {
    const { container } = render(<FieldCoreGlyph name="conversation" />);
    expect(container.querySelector('title')).toBeNull();
  });

  it('signal glyph has no <title> element', () => {
    const { container } = render(<FieldCoreGlyph name="signal" />);
    expect(container.querySelector('title')).toBeNull();
  });

  it('no glyph in the registry produces a <title> element', () => {
    for (const name of Object.keys(GLYPH_REGISTRY)) {
      const { container } = render(<FieldCoreGlyph name={name} />);
      expect(container.querySelector('title')).toBeNull();
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4-8 — Launcher: glyph, accessible name, no tooltip
// ─────────────────────────────────────────────────────────────────────────────

describe('4-8 — Launcher glyph, accessible name, and no tooltip', () => {
  it('launcher renders an SVG (the conversation glyph icon)', () => {
    const { container } = render(<AskFieldCore />);
    const launcher = container.querySelector('.ask-launcher');
    expect(launcher.querySelector('svg')).not.toBeNull();
  });

  it('launcher SVG contains a path element (speech bubble shape)', () => {
    const { container } = render(<AskFieldCore />);
    const launcher = container.querySelector('.ask-launcher');
    const svg = launcher.querySelector('svg');
    expect(svg.querySelector('path')).not.toBeNull();
  });

  it('launcher SVG contains circle elements (the three dots)', () => {
    const { container } = render(<AskFieldCore />);
    const launcher = container.querySelector('.ask-launcher');
    const svg = launcher.querySelector('svg');
    const circles = svg.querySelectorAll('circle');
    expect(circles.length).toBeGreaterThanOrEqual(3);
  });

  it('launcher label span is in DOM but aria-hidden', () => {
    const { container } = render(<AskFieldCore />);
    const label = container.querySelector('.ask-launcher-label');
    expect(label).not.toBeNull();
    expect(label.getAttribute('aria-hidden')).toBe('true');
  });

  it('launcher button has accessible name "Open Ask About FieldCore" (closed state)', () => {
    const { container } = render(<AskFieldCore />);
    const btn = container.querySelector('.ask-launcher');
    expect(btn.getAttribute('aria-label')).toBe('Open Ask About FieldCore');
  });

  it('launcher button has NO title attribute (no hover tooltip)', () => {
    const { container } = render(<AskFieldCore />);
    const btn = container.querySelector('.ask-launcher');
    expect(btn.hasAttribute('title')).toBe(false);
  });

  it('open launcher has accessible name "Ask About FieldCore — close assistant"', () => {
    const { container } = render(<AskFieldCore />);
    fireEvent.click(container.querySelector('.ask-launcher'));
    const btn = container.querySelector('.ask-launcher');
    expect(btn.getAttribute('aria-label')).toBe('Ask About FieldCore — close assistant');
  });

  it('open launcher still has NO title attribute', () => {
    const { container } = render(<AskFieldCore />);
    fireEvent.click(container.querySelector('.ask-launcher'));
    expect(container.querySelector('.ask-launcher').hasAttribute('title')).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 9-10 — Signal glyph unchanged, NOT used in launcher
// ─────────────────────────────────────────────────────────────────────────────

describe('9-10 — Signal glyph unchanged and not in launcher', () => {
  it('signal glyph still exists in the registry', () => {
    expect(GLYPH_REGISTRY['signal']).toBeTruthy();
  });

  it('signal glyph renders an SVG with a circle (the dot) and paths', () => {
    const { container } = render(<FieldCoreGlyph name="signal" />);
    const svg = container.querySelector('svg');
    expect(svg.querySelector('circle')).not.toBeNull();
    expect(svg.querySelectorAll('path').length).toBeGreaterThanOrEqual(2);
  });

  it('launcher SVG is size 18 (conversation glyph), not the signal size used elsewhere', () => {
    const { container } = render(<AskFieldCore />);
    const svg = container.querySelector('.ask-launcher svg');
    expect(svg.getAttribute('width')).toBe('18');
    expect(svg.getAttribute('height')).toBe('18');
  });

  it('launcher label still reads "Ask About FieldCore"', () => {
    const { container } = render(<AskFieldCore />);
    expect(container.querySelector('.ask-launcher-label').textContent).toBe('Ask About FieldCore');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 11 — No instruction text leaked
// ─────────────────────────────────────────────────────────────────────────────

describe('11 — No instruction text from prompt rendered', () => {
  it('launcher renders no instruction text', () => {
    const { container } = render(<AskFieldCore />);
    expect(container.textContent).not.toMatch(/DO NOT|HARD RULES|OWNER APPROVAL|PART 1|INSPECT FIRST/i);
  });

  it('open panel renders no instruction text', () => {
    const { container } = render(<AskFieldCore />);
    fireEvent.click(container.querySelector('.ask-launcher'));
    expect(container.textContent).not.toMatch(/DO NOT|HARD RULES|OWNER APPROVAL|Construction must match/i);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 12 — Panel header uses conversation glyph when open
// ─────────────────────────────────────────────────────────────────────────────

describe('12 — Panel header glyph when open', () => {
  it('open panel header contains an SVG icon', () => {
    const { container } = render(<AskFieldCore />);
    fireEvent.click(container.querySelector('.ask-launcher'));
    const header = container.querySelector('.ask-header');
    expect(header.querySelector('svg')).not.toBeNull();
  });

  it('open panel header SVG has three circles (conversation glyph dots)', () => {
    const { container } = render(<AskFieldCore />);
    fireEvent.click(container.querySelector('.ask-launcher'));
    const headerSvg = container.querySelector('.ask-header svg');
    const circles = headerSvg.querySelectorAll('circle');
    expect(circles.length).toBeGreaterThanOrEqual(3);
  });

  it('open panel header SVG is size 15', () => {
    const { container } = render(<AskFieldCore />);
    fireEvent.click(container.querySelector('.ask-launcher'));
    const headerSvg = container.querySelector('.ask-header svg');
    expect(headerSvg.getAttribute('width')).toBe('15');
  });
});
