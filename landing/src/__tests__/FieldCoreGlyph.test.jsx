/**
 * FieldCoreGlyph component tests.
 *
 * Covers:
 *  1. Registry has exactly 31 glyphs with unique, kebab-case names
 *  2. All 31 expected glyph names are present in the registry
 *  3. SVG root attributes: viewBox, fill, stroke
 *  4. SVG stroke-style attributes: strokeWidth, strokeLinecap, strokeLinejoin
 *  5. Unknown name renders nothing (null)
 *  6. Default accessibility: aria-hidden="true" when no aria-label
 *  7. Labeled accessibility: aria-label set; aria-hidden removed
 *  8. Explicit aria-hidden prop is honoured when no aria-label
 *  9. Default size is 20
 * 10. Custom size prop sets width and height
 * 11. className prop is forwarded to the SVG element
 * 12. Every glyph in the registry renders without throwing
 */
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import FieldCoreGlyph, { GLYPH_REGISTRY, GLYPH_NAMES } from '@/components/FieldCoreGlyph';

const EXPECTED_NAMES = [
  'signal', 'interlock', 'lifeline', 'editorial-page',
  'identity-ring', 'authority-mark', 'evidence-stack', 'verification-seal',
  'policy-bracket', 'decision-diamond',
  'boundary-frame', 'institution-grid', 'human-gate', 'capability-split',
  'machine-link', 'execution-arrow', 'history-loop',
  'assurance-ring', 'security-standard', 'probe', 'privacy-boundary', 'global-privacy',
  'developer-nodes', 'use-case-lens',
  'banking-ledger', 'clinical-cross', 'section-mark', 'operations-node',
  'arrow-ne', 'chevron-right', 'conversation',
];

// ── 1 & 2. Registry shape ────────────────────────────────────────────────────

describe('GLYPH_REGISTRY', () => {
  it('has exactly 31 entries', () => {
    expect(GLYPH_NAMES).toHaveLength(31);
  });

  it('has no duplicate names', () => {
    expect(new Set(GLYPH_NAMES).size).toBe(GLYPH_NAMES.length);
  });

  it('contains every expected glyph name', () => {
    for (const name of EXPECTED_NAMES) {
      expect(GLYPH_NAMES).toContain(name);
    }
  });

  it('GLYPH_NAMES matches Object.keys(GLYPH_REGISTRY)', () => {
    expect(GLYPH_NAMES).toEqual(Object.keys(GLYPH_REGISTRY));
  });
});

// ── 3. SVG root attributes ───────────────────────────────────────────────────

describe('SVG root attributes', () => {
  it('renders an svg element', () => {
    const { container } = render(<FieldCoreGlyph name="signal" />);
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('has viewBox="0 0 24 24"', () => {
    const { container } = render(<FieldCoreGlyph name="signal" />);
    expect(container.querySelector('svg').getAttribute('viewBox')).toBe('0 0 24 24');
  });

  it('has fill="none"', () => {
    const { container } = render(<FieldCoreGlyph name="signal" />);
    expect(container.querySelector('svg').getAttribute('fill')).toBe('none');
  });

  it('has stroke="currentColor"', () => {
    const { container } = render(<FieldCoreGlyph name="signal" />);
    expect(container.querySelector('svg').getAttribute('stroke')).toBe('currentColor');
  });
});

// ── 4. Stroke-style attributes ───────────────────────────────────────────────

describe('stroke-style attributes', () => {
  it('has strokeWidth="1.5"', () => {
    const { container } = render(<FieldCoreGlyph name="chevron-right" />);
    expect(container.querySelector('svg').getAttribute('stroke-width')).toBe('1.5');
  });

  it('has strokeLinecap="round"', () => {
    const { container } = render(<FieldCoreGlyph name="chevron-right" />);
    expect(container.querySelector('svg').getAttribute('stroke-linecap')).toBe('round');
  });

  it('has strokeLinejoin="round"', () => {
    const { container } = render(<FieldCoreGlyph name="chevron-right" />);
    expect(container.querySelector('svg').getAttribute('stroke-linejoin')).toBe('round');
  });
});

// ── 5. Unknown name ──────────────────────────────────────────────────────────

describe('unknown glyph name', () => {
  it('renders null for an unrecognised name', () => {
    const { container } = render(<FieldCoreGlyph name="does-not-exist" />);
    expect(container.firstChild).toBeNull();
  });

  it('renders null when name is undefined', () => {
    const { container } = render(<FieldCoreGlyph name={undefined} />);
    expect(container.firstChild).toBeNull();
  });
});

// ── 6. Default accessibility ─────────────────────────────────────────────────

describe('default accessibility (no aria-label)', () => {
  it('has aria-hidden="true" by default', () => {
    const { container } = render(<FieldCoreGlyph name="signal" />);
    expect(container.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
  });

  it('does not expose an accessible name by default', () => {
    render(<FieldCoreGlyph name="signal" />);
    expect(screen.queryByRole('img')).toBeNull();
  });
});

// ── 7. Labeled accessibility ─────────────────────────────────────────────────

describe('aria-label prop', () => {
  it('sets the aria-label attribute', () => {
    const { container } = render(<FieldCoreGlyph name="signal" aria-label="Signal strength" />);
    expect(container.querySelector('svg').getAttribute('aria-label')).toBe('Signal strength');
  });

  it('removes aria-hidden when aria-label is provided', () => {
    const { container } = render(<FieldCoreGlyph name="signal" aria-label="Signal strength" />);
    expect(container.querySelector('svg').hasAttribute('aria-hidden')).toBe(false);
  });

  it('is findable as an img role when aria-label is provided', () => {
    render(<FieldCoreGlyph name="signal" aria-label="Signal strength" />);
    expect(screen.getByRole('img', { name: 'Signal strength' })).toBeTruthy();
  });
});

// ── 8. Explicit aria-hidden ──────────────────────────────────────────────────

describe('explicit aria-hidden prop', () => {
  it('respects aria-hidden={false} when no aria-label', () => {
    const { container } = render(<FieldCoreGlyph name="signal" aria-hidden={false} />);
    expect(container.querySelector('svg').getAttribute('aria-hidden')).toBe('false');
  });
});

// ── 9 & 10. Size prop ────────────────────────────────────────────────────────

describe('size prop', () => {
  it('defaults to size 20', () => {
    const { container } = render(<FieldCoreGlyph name="signal" />);
    const svg = container.querySelector('svg');
    expect(svg.getAttribute('width')).toBe('20');
    expect(svg.getAttribute('height')).toBe('20');
  });

  it('applies a custom size', () => {
    const { container } = render(<FieldCoreGlyph name="signal" size={32} />);
    const svg = container.querySelector('svg');
    expect(svg.getAttribute('width')).toBe('32');
    expect(svg.getAttribute('height')).toBe('32');
  });
});

// ── 11. className prop ───────────────────────────────────────────────────────

describe('className prop', () => {
  it('forwards className to the svg element', () => {
    const { container } = render(<FieldCoreGlyph name="signal" className="my-icon" />);
    expect(container.querySelector('svg').classList.contains('my-icon')).toBe(true);
  });
});

// ── 12. All glyphs render ────────────────────────────────────────────────────

describe('all 31 glyphs render without error', () => {
  for (const name of EXPECTED_NAMES) {
    it(`renders "${name}"`, () => {
      const { container } = render(<FieldCoreGlyph name={name} />);
      expect(container.querySelector('svg')).not.toBeNull();
    });
  }
});
