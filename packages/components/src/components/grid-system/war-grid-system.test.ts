import { afterEach, describe, expect, it } from 'vitest';
import './war-grid-system.js';
import {
  breakpointFor,
  columnsFor,
  placement,
  responsive,
} from './grid-system-model.js';

const points = { sm: 480, md: 768, lg: 1024 };

afterEach(() => document.body.replaceChildren());

describe('grid system model', () => {
  it('finds breakpoints and inherits responsive values', () => {
    expect([300, 500, 800, 2000].map((w) => breakpointFor(w, points))).toEqual([
      'base',
      'sm',
      'md',
      'lg',
    ]);
    expect(responsive('12 md:6 lg:3', 'base', points)).toBe('12');
    expect(responsive('12 md:6 lg:3', 'sm', points)).toBe('12');
    expect(responsive('12 md:6 lg:3', 'md', points)).toBe('6');
    expect(responsive('12 md:6 lg:3', 'lg', points)).toBe('3');
    expect(responsive('', 'lg', points)).toBeUndefined();
  });

  it('chooses columns per breakpoint', () => {
    const per = { base: 1, md: 4 };
    expect(columnsFor('sm', 12, per, points)).toBe(1);
    expect(columnsFor('lg', 12, per, points)).toBe(4);
    expect(columnsFor('lg', 12, null, points)).toBe(12);
  });

  it('places cells by span, line and offset', () => {
    const base = { span: 4, rowSpan: 1, offset: 0 };
    expect(placement(base, 12).column).toBe('span 4');
    expect(placement({ ...base, span: 40 }, 12).column).toBe('span 12');
    expect(placement({ ...base, start: 2, end: 6 }, 12).column).toBe('2 / 6');
    expect(placement({ ...base, offset: 2 }, 12).column).toBe('3 / span 4');
    expect(placement({ ...base, rowSpan: 2 }, 12).row).toBe('span 2');
  });
});

describe('war-grid-system', () => {
  it('moves, resizes and restores a layout', async () => {
    const grid = document.createElement('war-grid-system');
    for (const key of ['a', 'b', 'c']) {
      const cell = document.createElement('div');
      cell.dataset.key = key;
      grid.append(cell);
    }
    document.body.append(grid);
    await grid.updateComplete;
    const saved = grid.getLayout();
    expect(grid.move(0, 2)).toBe(true);
    expect(grid.getLayout().order).toEqual(['b', 'c', 'a']);
    grid.resizeCell('b', 5);
    expect(grid.getLayout().cells[0]).toMatchObject({ key: 'b', span: 5 });
    grid.setLayout(saved);
    expect(grid.getLayout().order).toEqual(['a', 'b', 'c']);
    expect(grid.getStats()).toMatchObject({ move: 1, resize: 1 });
  });

  it('renders data driven cells', async () => {
    const grid = document.createElement('war-grid-system');
    grid.items = [
      { id: 1, text: 'One' },
      { id: 2, text: 'Two', spacer: true },
    ];
    document.body.append(grid);
    await grid.updateComplete;
    expect(grid.shadowRoot!.querySelectorAll('.cell')).toHaveLength(2);
    expect(grid.shadowRoot!.querySelector('[data-spacer]')).not.toBeNull();
  });
});
