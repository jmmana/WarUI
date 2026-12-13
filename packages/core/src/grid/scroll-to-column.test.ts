import { describe, expect, it } from 'vitest';
import { gridScrollLeftForColumn } from './scroll-to-column.js';

const col = { id: 'c', left: 800, width: 120 };
describe('scroll to column', () => {
  it('start/end alignment in center pane', () => {
    expect(
      gridScrollLeftForColumn(col, {
        scrollLeft: 0,
        centerWidth: 400,
        align: 'start',
      }),
    ).toBe(800);
    expect(
      gridScrollLeftForColumn(col, {
        scrollLeft: 0,
        centerWidth: 400,
        align: 'end',
      }),
    ).toBe(520);
  });
  it('wide columns align start and auto is minimal', () => {
    expect(
      gridScrollLeftForColumn(
        { ...col, width: 500 },
        { scrollLeft: 0, centerWidth: 400, align: 'end' },
      ),
    ).toBe(800);
    expect(
      gridScrollLeftForColumn(col, { scrollLeft: 700, centerWidth: 400 }),
    ).toBe(700);
  });
  it('hidden columns throw', () => {
    expect(() =>
      gridScrollLeftForColumn(
        { ...col, hidden: true },
        { scrollLeft: 0, centerWidth: 400 },
      ),
    ).toThrow('hidden');
  });
});
