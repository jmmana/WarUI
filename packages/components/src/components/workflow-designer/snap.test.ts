import { createSnapper } from './snap-drag.js';
import { describe, expect, it } from 'vitest';
import { computeClamped, computeSnapped } from './snap.js';

const box = (x: number, y: number) => ({ x, y, width: 100, height: 40 });
const others = new Map([['a', box(200, 0)]]);

describe('computeSnapped', () => {
  it('puts the corner or the middle on the grid', () => {
    const grid = { snapToGrid: true, gridSize: 20 };
    expect(
      computeSnapped(box(0, 0), { x: 31, y: 9 }, others, grid, 1).by,
    ).toEqual({ x: 40, y: 0 });
    const middle = { ...grid, snapAnchor: 'center' as const };
    const { by } = computeSnapped(
      box(0, 0),
      { x: 31, y: 9 },
      others,
      middle,
      1,
    );
    expect([(by.x + 50) % 20, (by.y + 20) % 20]).toEqual([0, 0]);
  });

  it('prefers an aligned step to the grid', () => {
    const options = { snapToGrid: true, alignmentGuides: true };
    const { by, guides } = computeSnapped(
      box(0, 200),
      { x: 203, y: 0 },
      others,
      options,
      1,
    );
    expect(by).toEqual({ x: 200, y: 0 });
    expect(guides[0]).toMatchObject({ axis: 'x', isCenter: true, id: 'a' });
  });

  it('measures the tolerance on the screen', () => {
    const options = { alignmentGuides: true, snapTolerance: 6 };
    const near = (zoom: number) =>
      computeSnapped(box(0, 200), { x: 210, y: 0 }, others, options, zoom).by.x;
    expect(near(0.5)).toBe(200);
    expect(near(2)).toBe(210);
  });

  it('compares only what is asked and may show without snapping', () => {
    const edges = { alignmentGuides: true, guideTargets: 'edges' as const };
    const found = computeSnapped(
      box(0, 200),
      { x: 200, y: 0 },
      others,
      edges,
      1,
    );
    expect(found.guides.every((guide) => !guide.isCenter)).toBe(true);
    const shown = { alignmentGuides: true, snapToObjects: false };
    const free = computeSnapped(
      box(0, 200),
      { x: 203, y: 0 },
      others,
      shown,
      1,
    );
    expect([free.by.x, free.guides.length]).toEqual([203, 0]);
  });
});

describe('computeClamped', () => {
  it('keeps every box inside the bounds', () => {
    const bounds = { x: 0, y: 0, width: 400, height: 100 };
    const boxes = [box(0, 0), box(150, 40)];
    expect(computeClamped(boxes, bounds, { x: 500, y: -5 })).toEqual({
      x: 150,
      y: 0,
    });
    expect(computeClamped([box(-20, 0)], bounds, { x: -5, y: 0 }).x).toBe(0);
  });
});

describe('createSnapper', () => {
  it('draws no guide to a step that moves along', () => {
    const rects = new Map([
      ['a', { x: 0, y: 0, width: 100, height: 40 }],
      ['e', { x: 0, y: 200, width: 100, height: 40 }],
    ]);
    const host = {
      options: { alignmentGuides: true, snapTolerance: 8 },
      renderRoot: document.createElement('div'),
    } as unknown as Parameters<typeof createSnapper>[0];
    const move = (ids: string[]) =>
      createSnapper(host, rects, ids, 'a').compute({ x: 3, y: 0 }, false).x;
    expect(move(['a'])).toBe(0);
    expect(move(['a', 'e'])).toBe(3);
  });
});
