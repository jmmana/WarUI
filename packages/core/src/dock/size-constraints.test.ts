import { describe, expect, it } from 'vitest';
import { DockLayoutError, type DockNode } from './document-area.js';
import {
  collapseNode,
  expandNode,
  resolveSizes,
  resolveSplitSizes,
  validateSizeConstraints,
  type SizeSpec,
} from './size-constraints.js';
import { createDockModel } from './layout.js';

const px = (value: number, extra: Partial<SizeSpec> = {}): SizeSpec => ({
  size: { value, unit: 'px' },
  collapsed: false,
  ...extra,
});
const fr = (value: number, extra: Partial<SizeSpec> = {}): SizeSpec => ({
  size: { value, unit: 'fr' },
  collapsed: false,
  ...extra,
});

const matrix: {
  name: string;
  specs: SizeSpec[];
  width: number;
  expected: number[];
  overflow?: boolean;
}[] = [
  {
    name: 'px keeps its width and fr children absorb the rest',
    specs: [px(240, { minSize: 180, maxSize: 400 }), fr(1), fr(1)],
    width: 1000,
    expected: [240, 380, 380],
  },
  { name: 'px above maxSize is clamped', specs: [px(500, { maxSize: 400 }), fr(1)], width: 1000, expected: [400, 600] },
  { name: 'px below minSize is raised', specs: [px(100, { minSize: 180 }), fr(1)], width: 1000, expected: [180, 820] },
  { name: 'fr weights are proportional', specs: [fr(1), fr(3)], width: 400, expected: [100, 300] },
  { name: 'fr minSize wins over the share', specs: [fr(1, { minSize: 500 }), fr(1)], width: 800, expected: [500, 300] },
  { name: 'fr maxSize frees space for siblings', specs: [fr(1, { maxSize: 100 }), fr(1)], width: 800, expected: [100, 700] },
  {
    name: 'min and max freeze in several rounds',
    specs: [fr(1, { minSize: 300 }), fr(1, { maxSize: 50 }), fr(1)],
    width: 600,
    expected: [300, 50, 250],
  },
  { name: 'collapsed children take 0 px', specs: [px(240), fr(1), fr(1, { collapsed: true })], width: 1000, expected: [240, 760, 0] },
  {
    name: 'space stays empty when everything is capped',
    specs: [fr(1, { maxSize: 100 }), fr(1, { maxSize: 100 })],
    width: 500,
    expected: [100, 100],
  },
  {
    name: 'minSizes larger than the container overflow (scroll keeps minSize)',
    specs: [px(300, { minSize: 300 }), fr(1, { minSize: 200 })],
    width: 400,
    expected: [300, 200],
    overflow: true,
  },
];

describe('F08 constraint solver matrix', () => {
  it.each(matrix)('$name', ({ specs, width, expected, overflow }) => {
    const result = resolveSizes(specs, width);
    expect(result.sizes).toHaveLength(expected.length);
    result.sizes.forEach((size, i) => expect(size).toBeCloseTo(expected[i] ?? Number.NaN, 5));
    expect(result.overflow).toBe(overflow ?? false);
  });

  it('never violates min/max at any container width and px keeps its size', () => {
    const specs = [px(240, { minSize: 180, maxSize: 400 }), fr(1, { minSize: 100 }), px(200, { minSize: 120, maxSize: 300 })];
    for (let width = 600; width <= 1600; width += 50) {
      const { sizes, overflow } = resolveSizes(specs, width);
      expect(overflow).toBe(false);
      expect(sizes[0]).toBe(240);
      expect(sizes[2]).toBe(200);
      expect(sizes[1]).toBeGreaterThanOrEqual(100);
      expect(sizes.reduce((a, b) => a + b, 0)).toBeCloseTo(width, 5);
    }
  });

  it('rejects an invalid container width', () => {
    expect(() => resolveSizes([fr(1)], -1)).toThrow(DockLayoutError);
    expect(() => resolveSizes([fr(1)], Number.NaN)).toThrow(DockLayoutError);
  });

  it('handles an empty split', () => {
    expect(resolveSizes([], 500)).toEqual({ sizes: [], overflow: false, contentSize: 0, allCollapsed: false });
  });
});

describe('F08 overflow strategy', () => {
  const specs = [px(300, { minSize: 300 }), fr(1, { minSize: 200 })];

  it('scroll keeps sizes and reports the content size', () => {
    const result = resolveSizes(specs, 400, { overflow: 'scroll' });
    expect(result).toMatchObject({ sizes: [300, 200], overflow: true, contentSize: 500 });
  });

  it('shrink scales proportionally to the container', () => {
    const result = resolveSizes(specs, 400, { overflow: 'shrink' });
    expect(result.overflow).toBe(true);
    expect(result.contentSize).toBe(400);
    expect(result.sizes[0]).toBeCloseTo(240);
    expect(result.sizes[1]).toBeCloseTo(160);
  });

  it('does not touch sizes that fit', () => {
    expect(resolveSizes([fr(1), fr(1)], 400, { overflow: 'shrink' }).overflow).toBe(false);
  });
});

describe('F08 collapsed edge cases', () => {
  it('every child collapsed: all 0 and flagged', () => {
    const result = resolveSizes([fr(1, { collapsed: true }), px(100, { collapsed: true })], 500);
    expect(result.sizes).toEqual([0, 0]);
    expect(result.allCollapsed).toBe(true);
    expect(result.overflow).toBe(false);
  });

  it('collapsed children ignore their constraints', () => {
    expect(resolveSizes([px(240, { minSize: 180, collapsed: true }), fr(1)], 500).sizes).toEqual([0, 500]);
  });
});

function tree(): DockNode {
  return {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    children: [
      { type: 'tabs', id: 'side', size: { value: 240, unit: 'px' }, minSize: 180, maxSize: 400 },
      { type: 'tabs', id: 'main', size: { value: 1, unit: 'fr' } },
      { type: 'tabs', id: 'right', size: { value: 220, unit: 'px' }, minSize: 120 },
    ],
  };
}

describe('F08 validation', () => {
  it('accepts a valid split and defaults missing sizes to 1fr', () => {
    expect(validateSizeConstraints(tree())).toEqual([]);
    const result = resolveSplitSizes({ type: 'split', children: [{ type: 'tabs' }, { type: 'tabs' }] }, 400);
    expect(result.sizes).toEqual([200, 200]);
  });

  it('rejects minSize greater than maxSize', () => {
    const root = tree();
    const side = root.children?.[0];
    if (side) {
      side.minSize = 500;
      side.maxSize = 400;
    }
    expect(validateSizeConstraints(root).map((i) => i.code)).toEqual(['min-greater-than-max']);
    expect(() => resolveSplitSizes(root, 1000)).toThrow(DockLayoutError);
  });

  it('rejects bad units, values and bounds', () => {
    const bad = (child: DockNode) =>
      validateSizeConstraints({ type: 'split', children: [child] }).map((i) => i.code);
    expect(bad({ type: 'tabs', size: { value: 1, unit: 'em' } })).toEqual(['invalid-size']);
    expect(bad({ type: 'tabs', size: { value: 0, unit: 'fr' } })).toEqual(['invalid-size']);
    expect(bad({ type: 'tabs', size: { value: -1, unit: 'px' } })).toEqual(['invalid-size']);
    expect(bad({ type: 'tabs', size: 'wide' })).toEqual(['invalid-size']);
    expect(bad({ type: 'tabs', minSize: -5 })).toEqual(['invalid-constraint']);
    expect(bad({ type: 'tabs', maxSize: Number.NaN })).toEqual(['invalid-constraint']);
    expect(bad({ type: 'tabs', collapsed: 'yes' })).toEqual(['invalid-constraint']);
  });

  it('needs a split node', () => {
    expect(() => resolveSplitSizes({ type: 'tabs' }, 100)).toThrow(DockLayoutError);
  });
});

describe('F08 collapse and expand', () => {
  it('stores collapsed and keeps the size; expand restores the original exactly', () => {
    const root = tree();
    const snapshot = JSON.stringify(root);
    const collapsed = collapseNode(root, 'right');
    expect(JSON.stringify(root)).toBe(snapshot);
    const right = collapsed.children?.[2];
    expect(right?.collapsed).toBe(true);
    expect(right?.size).toEqual({ value: 220, unit: 'px' });
    expect(resolveSplitSizes(collapsed, 1000).sizes).toEqual([240, 760, 0]);
    expect(expandNode(collapsed, 'right')).toEqual(root);
    expect(resolveSplitSizes(expandNode(collapsed, 'right'), 1000).sizes).toEqual([240, 540, 220]);
  });

  it('is a no-op (same reference) when already in the requested state', () => {
    const root = tree();
    expect(expandNode(root, 'right')).toBe(root);
    const collapsed = collapseNode(root, 'right');
    expect(collapseNode(collapsed, 'right')).toBe(collapsed);
  });

  it('throws for unknown ids and for a root without a parent split', () => {
    expect(() => collapseNode(tree(), 'nope')).toThrow(DockLayoutError);
    expect(() => collapseNode(tree(), 'root')).toThrow(DockLayoutError);
  });
});

describe('F08 round trip', () => {
  it('sizes and constraints survive JSON and the layout model unchanged', () => {
    const root = collapseNode(tree(), 'right');
    expect(JSON.parse(JSON.stringify(root))).toEqual(root);
    const restored = createDockModel({ root }).getLayout().root;
    expect(restored.children?.map((c) => [c.id, c.size, c.minSize, c.maxSize, c.collapsed])).toEqual(
      root.children?.map((c) => [c.id, c.size, c.minSize, c.maxSize, c.collapsed]),
    );
  });
});