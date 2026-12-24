import { describe, expect, it } from 'vitest';
import { getLassoKeys, getLassoRect, isLassoHit } from './lasso-geometry.js';
import { getLassoScrollStep } from './lasso-scroll.js';
import { getLassoRects } from './lasso-estimate.js';

describe('lasso geometry', () => {
  const lasso = getLassoRect({ x: 50, y: 25 }, { x: 0, y: 0 });

  it('takes any overlap, or only full cover in contain mode', () => {
    const item = { left: 0, top: 20, right: 40, bottom: 30 };
    expect(isLassoHit(lasso, item, 'touch')).toBe(true);
    expect(isLassoHit(lasso, item, 'contain')).toBe(false);
  });

  it('combines the hits with the selection before the drag', () => {
    expect(getLassoKeys([1], [2], 'replace')).toEqual([2]);
    expect(getLassoKeys([1], [1, 2], 'add')).toEqual([1, 2]);
    expect(getLassoKeys([1], [1, 2], 'toggle')).toEqual([2]);
  });

  it('scrolls only inside the edge zones', () => {
    const view = { top: 0, bottom: 200 };
    expect(getLassoScrollStep(100, view, 40, 'normal')).toBe(0);
    expect(getLassoScrollStep(190, view, 40, 'fast')).toBe(20);
    expect(getLassoScrollStep(5, view, 40, 'slow')).toBe(-4);
  });
});

describe('rows a virtual list never rendered', () => {
  const row = (top: number, left = 0) => ({
    left,
    top,
    right: left + 100,
    bottom: top + 10,
  });
  const size = () => undefined;

  it('are placed from the rendered ones, in a list and in a grid', () => {
    const list = getLassoRects([0, 1, 2, 3], new Map([['1', row(10)]]), size);
    expect(list.get('0')).toEqual(row(0));
    expect(list.get('3')).toEqual(row(30));
    const grid = getLassoRects(
      [0, 1, 2, 3, 4, 5],
      new Map([
        ['0', row(0)],
        ['1', row(0, 100)],
        ['2', row(20)],
      ]),
      size,
    );
    expect(grid.get('5')).toEqual(row(40, 100));
  });
});
