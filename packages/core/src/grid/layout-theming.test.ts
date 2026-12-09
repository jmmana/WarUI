import { describe, expect, it } from 'vitest';
import { createAutoHeightLayout } from './auto-height-layout.js';
import { gridViewCss } from './view/grid-view-styles.js';

describe('bounded auto-height (GRID-A25-F14)', () => {
  const make = (rowCount: number, extra = {}) =>
    createAutoHeightLayout({
      layout: 'auto-height',
      rowCount,
      rowHeight: 30,
      headerHeight: 30,
      minVisibleRows: 3,
      maxVisibleRows: 10,
      ...extra,
    });

  it('stays between the minimum and the cap', () => {
    expect(make(1).getHeight()).toBe(120);
    expect(make(5).getHeight()).toBe(180);
    expect(make(500).getHeight()).toBe(330);
    expect(make(500, { maxHeight: 200 }).getHeight()).toBe(200);
  });

  it('virtualizes and scrolls only above the cap', () => {
    const layout = make(5);
    const element = document.createElement('div');
    layout.applyTo(element);
    expect(layout.isVirtualized()).toBe(false);
    layout.setRowCount(11);
    expect(layout.isVirtualized()).toBe(true);
    expect(element.style.overflowY).toBe('auto');
    layout.setRowCount(10);
    expect(element.style.overflowY).toBe('visible');
  });
});

describe('grid stylesheet (GRID-A25-F21, F22)', () => {
  it('uses logical properties only', () => {
    expect(
      gridViewCss.match(
        /(?:margin|padding|border)-(?:left|right)|[;{]\s*(?:left|right)\s*:|(?:text-align|float):\s*(?:left|right)/g,
      ),
    ).toBeNull();
  });

  it('times motion with tokens and honors reduced motion', () => {
    const transitions = gridViewCss.match(/transition:[^;}]+/g) ?? [];
    expect(transitions.length).toBeGreaterThan(0);
    for (const rule of transitions)
      expect(rule).toMatch(/none|var\(--war-motion-duration-/);
    expect(gridViewCss).toContain('prefers-reduced-motion: no-preference');
    expect(gridViewCss).toContain("[data-war-motion='reduced']");
  });
});
