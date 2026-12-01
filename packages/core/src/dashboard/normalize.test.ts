import { describe, expect, it, vi } from 'vitest';
import {
  normalizeLayout,
  type LayoutNormalizedEvent,
  type OverflowStrategy,
} from './normalize.js';
import type { RawDashboardItem } from './types.js';

const warn = vi.fn();

const broken: RawDashboardItem[] = [
  { id: 'a', x: -2, y: 0, w: 2, h: 1 },
  { id: 'b', x: 0, y: 0, w: 20, h: 1 },
  { id: 'c', x: 10.5, y: 0, w: 4, h: 1 },
  { id: 'd', x: 0, y: -1, w: 1, h: 1 },
];

function run(strategy: OverflowStrategy, layout = broken, columns = 12) {
  return normalizeLayout(layout, { columns, overflowStrategy: strategy, warn });
}

describe('normalizeLayout', () => {
  it('clamps negatives, floors fractions and clamps w to columns', () => {
    const { layout } = run('shift');
    expect(layout[0]).toMatchObject({ x: 0, w: 2 });
    expect(layout[1]).toMatchObject({ x: 0, w: 12 });
    expect(layout[3]).toMatchObject({ y: 0 });
  });

  it("'shift' moves overflowing items left", () => {
    expect(run('shift').layout[2]).toMatchObject({ x: 8, w: 4 });
  });

  it("'shrink' reduces w", () => {
    expect(run('shrink').layout[2]).toMatchObject({ x: 10, w: 2 });
  });

  it("'wrap' moves the item to the next free row at x=0", () => {
    expect(run('wrap').layout[2]).toMatchObject({ x: 0, y: 1, w: 4 });
  });

  it('wrap skips occupied rows', () => {
    const { layout } = run('wrap', [
      { id: 'a', x: 0, y: 1, w: 6, h: 2 },
      { id: 'b', x: 5, y: 0, w: 3, h: 1 },
    ], 6);
    expect(layout[1]).toMatchObject({ x: 0, y: 3 });
  });

  it('uses defaults for NaN, undefined and w=0, and converts strings', () => {
    const { layout, corrections } = run('shift', [
      { x: '3', y: NaN, w: undefined, h: 0 },
    ]);
    expect(layout[0]).toMatchObject({ x: 3, y: 0, w: 1, h: 1 });
    expect(corrections.every((c) => c.itemId === undefined)).toBe(true);
    expect(corrections.map((c) => c.rule)).toContain('coerce');
  });

  it('applies size constraints before the overflow strategy', () => {
    const { layout } = run('shift', [{ x: 5, y: 0, w: 2, h: 1, minW: 4 }], 6);
    expect(layout[0]).toMatchObject({ x: 2, w: 4 });
  });

  it('logs each correction with from, to and rule', () => {
    const { corrections } = run('shift', [{ id: 'a', x: -2, y: 0, w: 1, h: 1 }]);
    expect(corrections).toEqual([
      { itemId: 'a', index: 0, property: 'x', from: -2, to: 0, rule: 'negative' },
    ]);
  });

  it('preserves unknown properties and does not mutate the input', () => {
    const input = [{ id: 'a', x: -1, y: 0, w: 1, h: 1, data: { k: 1 } }];
    const copy = JSON.parse(JSON.stringify(input));
    const { layout } = run('shift', input);
    expect(layout[0]?.data).toEqual({ k: 1 });
    expect(input).toEqual(copy);
  });

  it('fires layoutNormalized only when a correction occurred', () => {
    const onLayoutNormalized = vi.fn();
    normalizeLayout([{ id: 'a', x: 0, y: 0, w: 2, h: 2 }], {
      columns: 6,
      onLayoutNormalized,
    });
    expect(onLayoutNormalized).not.toHaveBeenCalled();

    const events: LayoutNormalizedEvent[] = [];
    normalizeLayout(broken, {
      columns: 12,
      onLayoutNormalized: (e) => events.push(e),
      warn,
    });
    expect(events).toHaveLength(1);
    expect(events[0]?.corrections.length).toBeGreaterThan(0);
  });

  it('rejects an invalid column count', () => {
    expect(() => normalizeLayout([], { columns: 0 })).toThrow(RangeError);
  });
});

// Seeded generator: deterministic property-based testing without dependencies.
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pool: unknown[] = [
  -3, -1, 0, 0.5, 1, 2, 3, 5.7, 12, 20, '3', 'abc', NaN, undefined, Infinity,
  null,
];

describe('normalizeLayout properties', () => {
  it('is idempotent and always produces valid geometry', () => {
    const random = mulberry32(263);
    const pick = () => pool[Math.floor(random() * pool.length)];
    const strategies: OverflowStrategy[] = ['shift', 'shrink', 'wrap'];
    for (let run = 0; run < 300; run++) {
      const columns = 1 + Math.floor(random() * 12);
      const strategy = strategies[run % 3] as OverflowStrategy;
      const layout: RawDashboardItem[] = Array.from(
        { length: Math.floor(random() * 9) },
        () => {
          const item: Record<string, unknown> = {
            x: pick(), y: pick(), w: pick(), h: pick(),
          };
          if (random() < 0.4) item.minW = pick();
          if (random() < 0.4) item.maxW = pick();
          if (random() < 0.4) item.minH = pick();
          if (random() < 0.4) item.maxH = pick();
          return item;
        },
      );
      const once = normalizeLayout(layout, {
        columns,
        overflowStrategy: strategy,
        warn,
      }).layout;
      for (const item of once) {
        expect(Number.isInteger(item.x) && item.x >= 0).toBe(true);
        expect(Number.isInteger(item.y) && item.y >= 0).toBe(true);
        expect(Number.isInteger(item.w) && item.w >= 1).toBe(true);
        expect(Number.isInteger(item.h) && item.h >= 1).toBe(true);
        expect(item.x + item.w).toBeLessThanOrEqual(columns);
      }
      const twice = normalizeLayout(once, {
        columns,
        overflowStrategy: strategy,
        warn,
      });
      expect(twice.layout).toEqual(once);
      expect(twice.corrections).toEqual([]);
    }
  });
});