// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { LayoutItem } from './collision-modes.js';
import {
  createLayoutEngine,
  validateLayout,
  type LayoutOperation,
} from './layout-engine.js';
import { reflowLayout, reflowStrategies } from './layout-reflow.js';
import {
  compareIds,
  engineVersion,
  layoutHash,
  resolveLayout,
} from './layout-resolve.js';

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const item = (
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  extra: Partial<LayoutItem> = {},
): LayoutItem => ({ id, x, y, w, h, ...extra });

function randomItems(
  random: () => number,
  columns: number,
  count: number,
  withStatic: boolean,
): LayoutItem[] {
  const int = (n: number) => Math.floor(random() * n);
  return Array.from({ length: count }, (_, n) =>
    item(`i${n}`, int(columns), int(6), 1 + int(4), 1 + int(3), {
      ...(withStatic && random() < 0.2 ? { static: true } : {}),
    }),
  );
}

function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = copy[i] as T;
    copy[i] = copy[j] as T;
    copy[j] = a;
  }
  return copy;
}

const base: LayoutItem[] = [
  item('a', 0, 0, 4, 2),
  item('b', 4, 0, 4, 2),
  item('c', 8, 0, 4, 1),
  item('d', 8, 1, 2, 2),
  item('e', 10, 1, 2, 1),
  item('f', 0, 2, 6, 1),
  item('g', 6, 2, 2, 2),
  item('h', 8, 3, 4, 1),
];

describe('DASH-A01-F22 reflow', () => {
  it('produces valid collision-free layouts for every strategy', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const random = mulberry32(seed);
      const start = resolveLayout(randomItems(random, 12, 10, seed % 2 === 0), {
        columns: 12,
      });
      for (const to of [4, 6, 8, 16, 24])
        for (const strategy of reflowStrategies) {
          const out = reflowLayout(start, { from: 12, to, strategy });
          expect(validateLayout(out, { columns: to })).toEqual({
            valid: true,
            errors: [],
          });
          expect(out.map((i) => i.id).sort()).toEqual(
            start.map((i) => i.id).sort(),
          );
        }
    }
  });

  it('restores the layout on a 12 to 6 to 12 round trip with scale', () => {
    const down = reflowLayout(base, { from: 12, to: 6, strategy: 'scale' });
    expect(down.find((i) => i.id === 'c')).toMatchObject({ x: 4, w: 2 });
    const up = reflowLayout(down, { from: 6, to: 12, strategy: 'scale' });
    expect(up).toEqual(resolveLayout(base, { columns: 12 }));
  });

  it('keeps the reading order of items under flow', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const start = resolveLayout(randomItems(mulberry32(seed), 12, 10, false), {
        columns: 12,
      });
      for (const to of [4, 6, 8]) {
        const out = reflowLayout(start, { from: 12, to, strategy: 'flow' });
        expect(out.map((i) => i.id)).toEqual(start.map((i) => i.id));
      }
    }
  });

  it('keeps static items in place under flow where possible', () => {
    const layout = [
      item('s', 4, 2, 2, 2, { static: true }),
      item('a', 0, 0, 4, 1),
      item('b', 4, 0, 4, 1),
      item('c', 8, 0, 4, 1),
    ];
    const out = reflowLayout(layout, { from: 12, to: 6, strategy: 'flow' });
    expect(out.find((i) => i.id === 's')).toMatchObject({ x: 4, y: 2 });
    expect(validateLayout(out, { columns: 6 }).valid).toBe(true);
  });

  it('handles w rounding to 0 and minW above the column count', () => {
    const out = reflowLayout(
      [
        item('thin', 0, 0, 1, 1),
        { ...item('wide', 2, 1, 3, 1), minW: 8 } as LayoutItem,
      ],
      { from: 12, to: 4, strategy: 'scale' },
    );
    expect(out.find((i) => i.id === 'thin')?.w).toBe(1);
    expect(out.find((i) => i.id === 'wide')?.w).toBe(4);
    expect(validateLayout(out, { columns: 4 }).valid).toBe(true);
  });

  it('fires columnsChange with from, to and strategy', () => {
    const engine = createLayoutEngine({ columns: 12, layout: base });
    const seen: unknown[] = [];
    engine.on('columnsChange', (change) => seen.push(change));
    engine.apply({ type: 'setColumns', columns: 6, strategy: 'flow' });
    engine.apply({ type: 'setColumns', columns: 6 });
    expect(seen).toEqual([{ from: 12, to: 6, strategy: 'flow' }]);
    expect(engine.getColumns()).toBe(6);
  });
});

describe('DASH-A01-F23 deterministic resolution', () => {
  it('is pure and does not mutate its input', () => {
    const raw = randomItems(mulberry32(7), 12, 12, true);
    const frozen = Object.freeze(raw.map((i) => Object.freeze({ ...i })));
    const before = structuredClone(raw);
    const out = resolveLayout(frozen, { columns: 12 });
    expect(frozen).toEqual(before);
    expect(out).not.toBe(frozen);
  });

  it('is independent of the input array order', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const random = mulberry32(seed);
      const raw = randomItems(random, 12, 12, true);
      const expected = resolveLayout(raw, { columns: 12 });
      const shuffled = resolveLayout(shuffle(raw, random), { columns: 12 });
      expect(shuffled).toEqual(expected);
      expect(layoutHash(shuffle(raw, random))).toBe(layoutHash(raw));
    }
  });

  it('is idempotent', () => {
    const once = resolveLayout(randomItems(mulberry32(3), 12, 12, true), {
      columns: 12,
    });
    expect(resolveLayout(once, { columns: 12 })).toEqual(once);
  });

  it('compacts vertically around static items', () => {
    const out = resolveLayout(
      [item('a', 0, 0, 2, 1), item('s', 0, 3, 2, 1, { static: true }), item('b', 0, 5, 2, 1)],
      { columns: 12, compact: 'vertical' },
    );
    expect(out.map((i) => [i.id, i.y])).toEqual([
      ['a', 0],
      ['s', 3],
      ['b', 4],
    ]);
  });

  it('compares ids by code point and stringifies numeric ids', () => {
    expect(compareIds('\uFF5E', '\u{1F600}')).toBeLessThan(0);
    expect(compareIds(10, 2)).toBeLessThan(0);
    expect(() =>
      resolveLayout(
        [item('1', 0, 0, 1, 1), { ...item('x', 1, 0, 1, 1), id: 1 as unknown as string }],
        { columns: 12 },
      ),
    ).toThrow(RangeError);
  });

  it('handles coordinates near Number.MAX_SAFE_INTEGER', () => {
    const near = Number.MAX_SAFE_INTEGER - 10;
    expect(resolveLayout([item('a', 0, near, 1, 5)], { columns: 12 })[0]?.y).toBe(near);
    expect(() =>
      resolveLayout([item('a', 0, Number.MAX_SAFE_INTEGER, 1, 2)], { columns: 12 }),
    ).toThrow(RangeError);
  });

  it('hashes canonically', () => {
    const hash = layoutHash(base);
    expect(hash).toMatch(/^[0-9a-f]{16}$/);
    expect(layoutHash([...base].reverse())).toBe(hash);
    expect(layoutHash([item('a', 1, 0, 4, 2), ...base.slice(1)])).not.toBe(hash);
    expect(engineVersion.length).toBeGreaterThan(0);
  });

  it('twin engines agree after every operation', () => {
    const random = mulberry32(42);
    const int = (n: number) => Math.floor(random() * n);
    const start = resolveLayout(randomItems(random, 12, 8, false), { columns: 12 });
    const a = createLayoutEngine({ columns: 12, layout: start });
    const b = createLayoutEngine({ columns: 12, layout: shuffle(start, random) });
    for (let n = 0; n < 100; n++) {
      const layout = a.getLayout();
      const target = layout[int(layout.length)];
      const roll = int(10);
      let op: LayoutOperation;
      if (!target || roll === 0)
        op = { type: 'add', item: item(`n${n}`, int(12), int(8), 1 + int(3), 1 + int(2)) };
      else if (roll <= 4) op = { type: 'move', id: target.id, x: int(12), y: int(10) };
      else if (roll <= 8) op = { type: 'resize', id: target.id, w: 1 + int(4), h: 1 + int(3) };
      else op = layout.length > 4 ? { type: 'remove', id: target.id } : { type: 'move', id: target.id, x: 0, y: 0 };
      a.apply(op);
      b.apply(op);
      expect(layoutHash(b.getLayout())).toBe(layoutHash(a.getLayout()));
      expect(b.getLayout()).toEqual(a.getLayout());
    }
  });
});

describe('DASH-A01-F24 headless engine', () => {
  it('runs in Node without a DOM', () => {
    expect(typeof document).toBe('undefined');
    expect(typeof window).toBe('undefined');
  });

  it('validates with documented error codes and does not mutate input', () => {
    const layout = [
      item('a', 0, 0, 4, 2),
      item('b', 2, 1, 4, 2),
      item('c', 10, 0, 4, 1),
      item('d', 0, 0.5, 1, 1),
      item('a', 5, 5, 1, 1),
    ];
    const before = structuredClone(layout);
    const engine = createLayoutEngine({ columns: 12 });
    const result = engine.validate(layout);
    expect(layout).toEqual(before);
    expect(result.valid).toBe(false);
    expect(result.errors).toEqual([
      { code: 'duplicate-id', ids: ['a'] },
      { code: 'invalid-geometry', ids: ['d'] },
      { code: 'out-of-bounds', ids: ['c'] },
      { code: 'overlap', ids: ['a', 'b'] },
    ]);
    expect(engine.validate(base)).toEqual({ valid: true, errors: [] });
    expect(validateLayout(base, { columns: 0 }).errors).toEqual([
      { code: 'invalid-columns', ids: [] },
    ]);
  });

  it('preserves extra user fields through apply and structured clone', () => {
    type Widget = LayoutItem & { meta: { tag: string } };
    const widgets: Widget[] = [
      { ...item('a', 0, 0, 2, 2), meta: { tag: 'one' } },
      { ...item('b', 2, 0, 2, 2), meta: { tag: 'two' } },
    ];
    const engine = createLayoutEngine<Widget>({ columns: 12, layout: widgets });
    engine.apply({ type: 'move', id: 'a', x: 2, y: 0 });
    const out = structuredClone(engine.getLayout());
    expect(out.map((w) => w.meta.tag).sort()).toEqual(['one', 'two']);
    expect(validateLayout(out, { columns: 12 }).valid).toBe(true);
  });

  it('gives the same result for cloned operations (worker parity)', () => {
    const ops: LayoutOperation[] = [
      { type: 'move', id: 'a', x: 6, y: 1 },
      { type: 'resize', id: 'f', w: 3, h: 2 },
      { type: 'add', item: item('z', 0, 0, 3, 1) },
      { type: 'remove', id: 'h' },
    ];
    const direct = createLayoutEngine({ columns: 12, layout: base });
    const cloned = createLayoutEngine({ columns: 12, layout: structuredClone(base) });
    for (const op of ops) {
      direct.apply(op);
      cloned.apply(structuredClone(op));
    }
    expect(structuredClone(direct.getLayout())).toEqual(cloned.getLayout());
    expect(layoutHash(direct.getLayout())).toBe(layoutHash(cloned.getLayout()));
  });

  it('reports rejected block-mode changes and leaves the layout unchanged', () => {
    const engine = createLayoutEngine({
      columns: 12,
      collisionMode: 'block',
      layout: [item('a', 0, 0, 2, 2), item('b', 2, 0, 2, 2)],
    });
    const result = engine.apply({ type: 'move', id: 'a', x: 2, y: 0 });
    expect(result.rejected?.blockers).toEqual(['b']);
    expect(engine.getLayout().find((i) => i.id === 'a')).toMatchObject({ x: 0, y: 0 });
  });

  it('throws for unknown ids and duplicate adds', () => {
    const engine = createLayoutEngine({ columns: 12, layout: base });
    expect(() => engine.apply({ type: 'remove', id: 'nope' })).toThrow(RangeError);
    expect(() => engine.apply({ type: 'add', item: item('a', 0, 0, 1, 1) })).toThrow(RangeError);
  });
});
describe('batch transactions (F25)', () => {
  it('applies in order, rolls back on error and reports rejections', () => {
    const engine = createLayoutEngine({
      columns: 12,
      collisionMode: 'block',
      layout: [item('a', 0, 0, 2, 2), item('b', 2, 0, 2, 2)],
    });
    const before = engine.getLayout();
    expect(() =>
      engine.batch([
        { type: 'move', id: 'a', x: 0, y: 5 },
        { type: 'remove', id: 'nope' },
      ]),
    ).toThrow(RangeError);
    expect(engine.getLayout()).toEqual(before);
    const seen: number[] = [];
    engine.on('columnsChange', (c) => seen.push(c.to));
    const r = engine.batch([
      { type: 'move', id: 'a', x: 2, y: 0 },
      { type: 'setColumns', columns: 6 },
    ]);
    expect(r.rejected.map((e) => e.index)).toEqual([0]);
    expect(seen).toEqual([6]);
  });
});
