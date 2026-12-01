import { describe, expect, it } from 'vitest';
import {
  DashboardLayoutModel,
  dashboardLayoutHeight,
  normalizeDashboardLayout,
  placeDashboardItem,
  resolveDashboardLayout,
  type DashboardLayoutChange,
  type DashboardLayoutItem,
} from './compaction.js';

const item = (
  id: string,
  x: number,
  y: number,
  w = 1,
  h = 1,
): DashboardLayoutItem => ({ id, x, y, w, h });
const positions = (layout: readonly DashboardLayoutItem[]) =>
  Object.fromEntries(layout.map((i) => [i.id, [i.x, i.y]]));
const overlaps = (a: DashboardLayoutItem, b: DashboardLayoutItem) =>
  a.id !== b.id &&
  a.x < b.x + b.w &&
  b.x < a.x + a.w &&
  a.y < b.y + b.h &&
  b.y < a.y + a.h;
const canMoveUp = (layout: readonly DashboardLayoutItem[], i: DashboardLayoutItem) =>
  i.y > 0 && !layout.some((o) => overlaps({ ...i, y: i.y - 1 }, o));
const canMoveLeft = (layout: readonly DashboardLayoutItem[], i: DashboardLayoutItem) =>
  i.x > 0 && !layout.some((o) => overlaps({ ...i, x: i.x - 1 }, o));

function random(seed: number, count: number): DashboardLayoutItem[] {
  let state = seed;
  const next = (n: number) => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return Math.floor((state / 4294967296) * n);
  };
  return Array.from({ length: count }, (_, index) => {
    const w = 1 + next(3);
    return item(`i${index}`, next(13 - w), next(30), w, 1 + next(4));
  });
}

const dashboard = [
  item('A', 0, 0, 4, 2),
  item('B', 4, 1, 4, 2),
  item('C', 8, 0, 4, 3),
  item('D', 0, 4, 4, 2),
  item('E', 4, 6, 4, 1),
  item('F', 8, 5, 2, 2),
  item('G', 10, 7, 2, 2),
  item('H', 0, 9, 6, 2),
];

describe('vertical compaction', () => {
  it('closes vertical gaps', () => {
    expect(positions(resolveDashboardLayout(dashboard))).toEqual({
      A: [0, 0],
      B: [4, 0],
      C: [8, 0],
      D: [0, 2],
      E: [4, 2],
      F: [8, 3],
      G: [10, 3],
      H: [0, 4],
    });
  });

  it('never lets an item move up by 1 and never changes x, w or h', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const input = random(seed, 40);
      const output = resolveDashboardLayout(input, { compactType: 'vertical' });
      output.forEach((out, index) => {
        const source = input[index] as DashboardLayoutItem;
        expect([out.x, out.w, out.h]).toEqual([source.x, source.w, source.h]);
        expect(canMoveUp(output, out)).toBe(false);
        expect(output.some((other) => overlaps(out, other))).toBe(false);
      });
      expect(resolveDashboardLayout(output)).toEqual(output);
    }
  });

  it('does not depend on input order', () => {
    const input = random(9, 40);
    expect(positions(resolveDashboardLayout([...input].reverse()))).toEqual(
      positions(resolveDashboardLayout(input)),
    );
  });

  it('orders equal-y items in the same column by id', () => {
    const output = resolveDashboardLayout([
      item('b', 0, 0, 2, 2),
      item('a', 0, 0, 2, 2),
    ]);
    expect(positions(output)).toEqual({ a: [0, 0], b: [0, 2] });
  });

  it('keeps narrow items beside a tall item and stacks wide ones below it', () => {
    const output = resolveDashboardLayout([
      item('tall', 0, 0, 1, 10),
      item('narrow', 1, 5),
      item('wide', 0, 5, 2, 1),
    ]);
    expect(positions(output)).toEqual({
      tall: [0, 0],
      narrow: [1, 0],
      wide: [0, 10],
    });
  });

  it('resolves 1000 items quickly (loose CI guard, not a reference benchmark)', () => {
    const input = random(7, 1000);
    const start = performance.now();
    resolveDashboardLayout(input);
    expect(performance.now() - start).toBeLessThan(250);
  });
});

describe('horizontal compaction', () => {
  const tiles = [
    item('a', 1, 0, 2),
    item('b', 5, 0, 3),
    item('c', 10, 0, 2),
    item('d', 3, 1, 2),
    item('e', 7, 1, 2),
    item('f', 0, 2, 3),
    item('g', 6, 2, 2),
    item('t', 9, 1, 2, 2),
  ];

  it('moves tiles left within their row bands', () => {
    expect(
      positions(resolveDashboardLayout(tiles, { compactType: 'horizontal' })),
    ).toEqual({
      a: [0, 0],
      b: [2, 0],
      c: [5, 0],
      d: [0, 1],
      e: [2, 1],
      f: [0, 2],
      g: [3, 2],
      t: [5, 1],
    });
  });

  it('never lets an item move left by 1 and never changes y, w or h', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const input = random(seed, 40);
      const output = resolveDashboardLayout(input, {
        compactType: 'horizontal',
      });
      output.forEach((out, index) => {
        const source = input[index] as DashboardLayoutItem;
        expect([out.y, out.w, out.h]).toEqual([source.y, source.w, source.h]);
        expect(canMoveLeft(output, out)).toBe(false);
        expect(output.some((other) => overlaps(out, other))).toBe(false);
      });
    }
  });

  it('leaves a full row unchanged', () => {
    const row = [item('l', 0, 0, 6), item('r', 6, 0, 6)];
    expect(resolveDashboardLayout(row, { compactType: 'horizontal' })).toEqual(
      row,
    );
  });

  it('uses logical x, so right-to-left needs no different result', () => {
    const output = resolveDashboardLayout([item('a', 4, 0)], {
      compactType: 'horizontal',
    });
    expect(output).toEqual([item('a', 0, 0)]);
  });

  it('re-resolves deterministically when the mode changes at runtime', () => {
    const model = new DashboardLayoutModel(tiles, {
      compactType: 'horizontal',
    });
    const horizontal = model.getLayout();
    model.setCompactType('vertical');
    expect(model.getLayout()).toEqual(
      resolveDashboardLayout(horizontal, { compactType: 'vertical' }),
    );
    model.setCompactType('horizontal');
    const again = model.getLayout();
    model.setCompactType('none');
    model.setCompactType('horizontal');
    expect(model.getLayout()).toEqual(again);
  });
});

describe('free placement', () => {
  const frame = [
    item('top', 0, 0, 12),
    item('left', 0, 1, 1, 5),
    item('right', 11, 1, 1, 5),
    item('bottom', 0, 6, 12),
  ];

  it('is the identity after normalization when nothing collides', () => {
    expect(resolveDashboardLayout(frame, { compactType: 'none' })).toEqual(
      frame,
    );
    expect(
      resolveDashboardLayout([{ id: 'a', x: 1.9, y: 2.2, w: 0, h: 1.5 }], {
        compactType: 'none',
      }),
    ).toEqual([item('a', 1, 2, 1, 1)]);
  });

  it('keeps container height equal to max(y + h), including far-away items', () => {
    const layout = resolveDashboardLayout(
      [...frame, item('far', 3, 20, 2, 2)],
      { compactType: 'none' },
    );
    expect(dashboardLayoutHeight(layout)).toBe(22);
    expect(dashboardLayoutHeight([])).toBe(0);
  });

  it('defers collisions to collisionMode', () => {
    const colliding = [item('a', 0, 0, 2, 2), item('b', 1, 1, 2, 2)];
    expect(
      positions(
        resolveDashboardLayout(colliding, {
          compactType: 'none',
          collisionMode: 'push',
        }),
      ),
    ).toEqual({ a: [0, 0], b: [1, 2] });
    expect(
      resolveDashboardLayout(colliding, {
        compactType: 'none',
        collisionMode: 'overlap',
      }),
    ).toEqual(colliding);
  });

  it('places a new item at its exact cell and pushes occupants in push mode', () => {
    const none = { compactType: 'none', collisionMode: 'push' } as const;
    const free = placeDashboardItem(frame, item('n', 3, 2, 2, 2), none);
    expect(free.slice(0, 4)).toEqual(frame);
    expect(free.at(-1)).toEqual(item('n', 3, 2, 2, 2));
    const pushed = placeDashboardItem(frame, item('n', 0, 0, 2, 2), none);
    expect(pushed.at(-1)).toEqual(item('n', 0, 0, 2, 2));
    expect(pushed.find((i) => i.id === 'top')?.y).toBe(2);
    expect(pushed.some((a) => pushed.some((b) => overlaps(a, b)))).toBe(false);
  });

  it('allows the overlap in overlap mode', () => {
    const layout = placeDashboardItem(frame, item('n', 0, 0, 2, 2), {
      compactType: 'none',
      collisionMode: 'overlap',
    });
    expect(layout.slice(0, 4)).toEqual(frame);
  });

  it('collapses holes when switching from none to vertical', () => {
    const model = new DashboardLayoutModel(
      [...frame, item('n', 3, 12, 2, 2)],
      { compactType: 'none' },
    );
    expect(model.getHeight()).toBe(14);
    model.setCompactType('vertical');
    expect(model.getHeight()).toBe(9);
    expect(positions(model.getLayout())['n']).toEqual([3, 7]);
  });

  it('rejects duplicate ids and non-finite coordinates', () => {
    expect(() =>
      normalizeDashboardLayout([item('a', 0, 0), item('a', 1, 1)]),
    ).toThrow(RangeError);
    expect(() =>
      normalizeDashboardLayout([{ id: 'a', x: NaN, y: 0, w: 1, h: 1 }]),
    ).toThrow(RangeError);
  });
});

describe('DashboardLayoutModel', () => {
  it('emits a single layoutChange with all moved items on removal', () => {
    const model = new DashboardLayoutModel(dashboard);
    const changes: DashboardLayoutChange[] = [];
    const stop = model.onLayoutChange((change) => changes.push(change));
    model.removeItem('A');
    expect(changes).toHaveLength(1);
    expect(changes[0]?.moved.map((i) => i.id)).toEqual(['D', 'H']);
    expect(changes[0]?.layout.some((i) => i.id === 'A')).toBe(false);
    stop();
    model.removeItem('B');
    expect(changes).toHaveLength(1);
  });

  it('does not emit when a mode switch changes nothing', () => {
    const model = new DashboardLayoutModel(dashboard);
    let count = 0;
    model.onLayoutChange(() => count++);
    model.setCompactType('none');
    expect(count).toBe(0);
  });

  it('restores source data on reset using the active mode', () => {
    const model = new DashboardLayoutModel(dashboard, { compactType: 'none' });
    model.removeItem('A');
    model.reset(dashboard);
    expect(model.getLayout()).toEqual(dashboard);
  });

  it('throws when removing an unknown id', () => {
    expect(() => new DashboardLayoutModel(dashboard).removeItem('Z')).toThrow(
      RangeError,
    );
  });
});