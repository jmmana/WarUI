import { describe, expect, it } from 'vitest';
import { DockLayoutError } from './document-area.js';
import {
  createSplitSizing,
  parseSplitSize,
  resolveSplitSizes,
  type SplitPane,
} from './split-sizing.js';

const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
const widths = (panes: readonly SplitPane[], container: number, splitterSize = 0) =>
  resolveSplitSizes(panes, container, { splitterSize }).panes.map((p) => p.size);

/** Small deterministic PRNG so the randomized tests are reproducible. */
function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

describe('F04 proportional sizing', () => {
  it('parses the size grammar', () => {
    expect(parseSplitSize('30%')).toEqual({ value: 30, unit: '%' });
    expect(parseSplitSize('240px')).toEqual({ value: 240, unit: 'px' });
    expect(parseSplitSize(2)).toEqual({ value: 2, unit: 'weight' });
    expect(parseSplitSize(5, 'px')).toEqual({ value: 5, unit: 'px' });
    expect(parseSplitSize('1.5')).toEqual({ value: 1.5, unit: 'weight' });
    expect(parseSplitSize(-1)).toBeUndefined();
    expect(parseSplitSize(Number.NaN)).toBeUndefined();
    expect(parseSplitSize('-3px')).toBeUndefined();
    expect(parseSplitSize('abc')).toBeUndefined();
    expect(parseSplitSize(undefined)).toBeUndefined();
  });

  it('keeps a 1:2:1 ratio at every width within 1px', () => {
    const panes = [{ size: 1 }, { size: 2 }, { size: 1 }];
    for (let width = 300; width <= 1600; width++) {
      const sizes = widths(panes, width);
      expect(sum(sizes)).toBe(width);
      expect(Math.abs((sizes[0] ?? 0) - width / 4)).toBeLessThanOrEqual(1);
      expect(Math.abs((sizes[1] ?? 0) - width / 2)).toBeLessThanOrEqual(1);
      expect(Math.abs((sizes[2] ?? 0) - width / 4)).toBeLessThanOrEqual(1);
    }
  });

  it('keeps the ratio invariant for random weights, widths and splitters', () => {
    const next = random(42);
    for (let run = 0; run < 300; run++) {
      const count = 2 + Math.floor(next() * 5);
      const weights = Array.from({ length: count }, () => 0.1 + next() * 9.9);
      const width = 300 + Math.floor(next() * 1301);
      const splitter = Math.floor(next() * 9);
      const sizes = widths(
        weights.map((size) => ({ size })),
        width,
        splitter,
      );
      const available = width - splitter * (count - 1);
      const total = sum(weights);
      expect(sum(sizes)).toBe(available);
      sizes.forEach((size, i) => {
        expect(Math.abs(size - (available * (weights[i] ?? 0)) / total)).toBeLessThan(1);
      });
    }
  });

  it('normalises percentages that do not sum to 100', () => {
    expect(widths([{ size: '50%' }, { size: '25%' }], 600)).toEqual([400, 200]);
    expect(widths([{ size: '30%' }, { size: '30%' }], 600)).toEqual([300, 300]);
  });

  it('shares equally and warns when all weights are zero', () => {
    const result = resolveSplitSizes([{ size: 0 }, { size: 0 }, { size: 0 }], 300);
    expect(result.panes.map((p) => p.size)).toEqual([100, 100, 100]);
    expect(result.warnings.map((w) => w.code)).toEqual(['zero-weights']);
  });

  it('treats negative and NaN values as zero with a warning', () => {
    const result = resolveSplitSizes(
      [{ size: -1 }, { size: Number.NaN }, { size: 1 }],
      300,
    );
    expect(result.panes.map((p) => p.size)).toEqual([0, 0, 300]);
    expect(result.warnings.map((w) => w.code)).toEqual(['invalid-size', 'invalid-size']);
  });

  it('assigns rounding remainders deterministically without gap or overflow', () => {
    expect(widths([{}, {}, {}], 100)).toEqual([34, 33, 33]);
    expect(widths([{}, {}, {}], 100, 4)).toEqual([31, 31, 30]);
    expect(widths([{}, {}, {}], 101)).toEqual([34, 34, 33]);
  });

  it('rewrites weights after a drag so the ratio survives container resizes', () => {
    const sizing = createSplitSizing([{ size: 1 }, { size: 2 }, { size: 1 }], {
      containerSize: 800,
    });
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([200, 400, 200]);
    expect(sizing.dragSplitter(0, 300)).toBe(true);
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([300, 300, 200]);
    expect(sizing.getPanes().map((p) => p.size)).toEqual([1.5, 1.5, 1]);
    sizing.setContainerSize(1600);
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([600, 600, 400]);
  });

  it('emits containerResize only when the size changes', () => {
    const sizing = createSplitSizing([{}, {}], { containerSize: 400 });
    const seen: number[] = [];
    sizing.on('containerResize', (e) => seen.push(e.containerSize));
    sizing.setContainerSize(400);
    sizing.setContainerSize(500);
    expect(seen).toEqual([500]);
  });

  it('expresses aria-valuenow as a percentage of the parent split', () => {
    const sizing = createSplitSizing([{ size: 1 }, { size: 3 }], { containerSize: 1000 });
    const state = sizing.getSplitterState(0);
    expect(state?.valueNow).toBe(25);
    expect(state?.valueText).toBe('25%');
    expect(sizing.getSplitterState(1)).toBeUndefined();
  });
});

describe('F05 pixel and mixed sizing', () => {
  const mixed = (): SplitPane[] => [
    { size: 240, sizeUnit: 'px' },
    { size: 60, sizeUnit: '%' },
    { size: 40, sizeUnit: '%' },
  ];

  it('shares the space left after pixel panes by proportion', () => {
    expect(widths(mixed(), 1000)).toEqual([240, 456, 304]);
    expect(widths(mixed(), 1400)).toEqual([240, 696, 464]);
  });

  it('keeps pixel panes exact across container resizes', () => {
    for (let width = 500; width <= 2000; width += 7) {
      const sizes = widths(mixed(), width);
      expect(sizes[0]).toBe(240);
      expect(sum(sizes)).toBe(width);
    }
  });

  it('reports configured value with unit and resolved size', () => {
    const sizing = createSplitSizing(mixed(), { containerSize: 1000 });
    const panes = sizing.getSizes().panes;
    expect(panes[0]?.configured).toEqual({ value: 240, unit: 'px' });
    expect(panes[0]?.size).toBe(240);
    expect(panes[1]?.configured).toEqual({ value: 60, unit: '%' });
    expect(panes[1]?.size).toBe(456);
  });

  it('shrinks pixel panes proportionally down to their minimums on overflow', () => {
    const result = resolveSplitSizes(
      [
        { size: 400, sizeUnit: 'px', minSize: '100px' },
        { size: 400, sizeUnit: 'px', minSize: '200px' },
      ],
      600,
    );
    expect(result.panes.map((p) => p.size)).toEqual([280, 320]);
    expect(result.overflow).toBe(0);
  });

  it('reports overflow when even the minimums do not fit', () => {
    const panes: SplitPane[] = [
      { size: 200, sizeUnit: 'px', minSize: 80 },
      { size: 200, sizeUnit: 'px', minSize: 80 },
    ];
    const result = resolveSplitSizes(panes, 100);
    expect(result.panes.map((p) => p.size)).toEqual([80, 80]);
    expect(result.overflow).toBe(60);
    expect(result.overflowMode).toBe('scroll');
    expect(result.warnings.map((w) => w.code)).toEqual(['overflow']);
    expect(resolveSplitSizes(panes, 100, { overflow: 'clip' }).overflowMode).toBe('clip');
  });

  it('stretches the last pane when only pixel panes underfill the container', () => {
    const panes: SplitPane[] = [
      { size: 100, sizeUnit: 'px' },
      { size: 100, sizeUnit: 'px' },
    ];
    expect(widths(panes, 500)).toEqual([100, 400]);
  });

  it('reports unused space when every pane is capped', () => {
    const result = resolveSplitSizes(
      [
        { size: 100, sizeUnit: 'px', maxSize: 100 },
        { size: 100, sizeUnit: 'px', maxSize: 100 },
      ],
      500,
    );
    expect(result.panes.map((p) => p.size)).toEqual([100, 100]);
    expect(result.unused).toBe(300);
  });

  it('updates the pixel value and rebalances proportions when dragging', () => {
    const sizing = createSplitSizing(mixed(), { containerSize: 1000 });
    expect(sizing.dragSplitter(0, 300)).toBe(true);
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([300, 396, 304]);
    expect(sizing.getPanes()[0]).toMatchObject({ size: 300, sizeUnit: 'px' });
    sizing.setContainerSize(1300);
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([300, 566, 434]);
  });

  it('keeps proportional panes untouched when dragging between two pixel panes', () => {
    const sizing = createSplitSizing(
      [
        { size: 100, sizeUnit: 'px' },
        { size: 200, sizeUnit: 'px' },
        { size: 1 },
      ],
      { containerSize: 600 },
    );
    expect(sizing.dragSplitter(0, 150)).toBe(true);
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([150, 150, 300]);
    expect(sizing.getPanes()[2]?.size).toBe(1);
  });

  it('switches a pane unit at runtime keeping its visual size', () => {
    const sizing = createSplitSizing(mixed(), { containerSize: 1000 });
    sizing.setPaneUnit(0, '%');
    const sizes = sizing.getSizes().panes.map((p) => p.size);
    [240, 456, 304].forEach((expected, i) => {
      expect(Math.abs((sizes[i] ?? 0) - expected)).toBeLessThanOrEqual(1);
    });
    sizing.setPaneUnit(1, 'px');
    expect(sizing.getPanes()[1]).toMatchObject({ sizeUnit: 'px' });
    expect(sizing.getSizes().panes[1]?.configured.unit).toBe('px');
    expect(() => sizing.setPaneUnit(9, 'px')).toThrow(DockLayoutError);
  });

  it('announces the pixel value for a pixel pane', () => {
    const sizing = createSplitSizing([{ size: 240, sizeUnit: 'px' }, {}], {
      containerSize: 1000,
    });
    expect(sizing.getSplitterState(0)?.valueText).toBe('240 pixels');
  });
});

describe('F06 minimum and maximum sizes', () => {
  const properties = (): SplitPane[] => [
    { size: 1 },
    { size: 1, minSize: '180px', maxSize: '50%' },
    { size: 1 },
  ];

  it('stops the splitter exactly at the constraints on both sides', () => {
    const sizing = createSplitSizing(properties(), { containerSize: 1200 });
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([400, 400, 400]);
    expect(sizing.dragSplitter(0, 1000)).toBe(true);
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([620, 180, 400]);
    expect(sizing.dragSplitter(0, 0)).toBe(true);
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([200, 600, 400]);

    const other = createSplitSizing(properties(), { containerSize: 1200 });
    other.dragSplitter(1, 2000);
    expect(other.getSizes().panes.map((p) => p.size)).toEqual([400, 600, 200]);
    other.dragSplitter(1, 0);
    expect(other.getSizes().panes.map((p) => p.size)).toEqual([400, 180, 620]);
  });

  it('honours both neighbours simultaneously', () => {
    const sizing = createSplitSizing(
      [
        { minSize: 100, maxSize: 300 },
        { minSize: 100, maxSize: 250 },
      ],
      { containerSize: 400 },
    );
    sizing.dragSplitter(0, 100);
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([150, 250]);
    sizing.dragSplitter(0, 350);
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([300, 100]);
  });

  it('does not move the splitter when no movement is possible', () => {
    const sizing = createSplitSizing([{ minSize: 200 }, { minSize: 200 }], {
      containerSize: 400,
    });
    const events: number[] = [];
    sizing.on('resize', (e) => events.push(e.splitterIndex));
    expect(sizing.dragSplitter(0, 300)).toBe(false);
    expect(sizing.dragSplitter(0, Number.NaN)).toBe(false);
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([200, 200]);
    expect(events).toEqual([]);
  });

  it('emits resize with the splitter index after a drag', () => {
    const sizing = createSplitSizing([{}, {}], { containerSize: 400 });
    const events: number[] = [];
    sizing.on('resize', (e) => events.push(e.splitterIndex));
    sizing.dragSplitter(0, 100);
    expect(events).toEqual([0]);
  });

  it('resolves percent limits against the current container size', () => {
    const sizing = createSplitSizing([{ maxSize: '50%' }, {}], { containerSize: 1000 });
    expect(sizing.getSizes().panes[0]?.maxSize).toBe(500);
    sizing.setContainerSize(600);
    expect(sizing.getSizes().panes[0]?.maxSize).toBe(300);
    expect(sizing.getSizes().panes[0]?.size).toBe(300);
  });

  it('lets minSize win when it exceeds maxSize', () => {
    const result = resolveSplitSizes([{ minSize: 300, maxSize: 100 }, {}], 1000);
    expect(result.panes.map((p) => p.size)).toEqual([300, 700]);
    expect(result.panes[0]).toMatchObject({ minSize: 300, maxSize: 300 });
    expect(result.warnings.map((w) => w.code)).toEqual(['min-exceeds-max']);
  });

  it('ignores invalid constraints with a warning', () => {
    const result = resolveSplitSizes([{ minSize: 'big' }, {}], 100);
    expect(result.warnings.map((w) => w.code)).toEqual(['invalid-constraint']);
    expect(result.panes.map((p) => p.size)).toEqual([50, 50]);
  });

  it('clamps a pane that is outside a changed range on the next layout', () => {
    const sizing = createSplitSizing([{}, {}], { containerSize: 1000 });
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([500, 500]);
    sizing.updatePane(1, { maxSize: '100px' });
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([900, 100]);
    sizing.updatePane(1, { maxSize: undefined });
    expect(sizing.getSizes().panes.map((p) => p.size)).toEqual([500, 500]);
  });

  it('applies the overflow policy when minimums exceed the container', () => {
    const result = resolveSplitSizes(
      [{ minSize: '100px' }, { minSize: '100px' }, { minSize: '100px' }],
      250,
    );
    expect(result.panes.map((p) => p.size)).toEqual([100, 100, 100]);
    expect(result.overflow).toBe(50);

    const tooBig = resolveSplitSizes([{ minSize: '300px' }, {}], 100);
    expect(tooBig.panes.map((p) => p.size)).toEqual([300, 0]);
    expect(tooBig.overflow).toBe(200);
  });

  it('derives aria-valuemin and aria-valuemax from both neighbours', () => {
    const sizing = createSplitSizing(properties(), { containerSize: 1200 });
    expect(sizing.getSplitterState(0)).toEqual({
      valueNow: 33,
      valueMin: 17,
      valueMax: 52,
      valueText: '33%',
      rangeMin: 200,
      rangeMax: 620,
    });
    const tight = createSplitSizing([{ minSize: 200 }, { minSize: 200 }], {
      containerSize: 400,
    }).getSplitterState(0);
    expect(tight).toMatchObject({ valueMin: 50, valueMax: 50, valueNow: 50 });
  });
});