import { describe, expect, it } from 'vitest';
import {
  GridScrollError,
  gridResolveRow,
  gridScrollTopForRow,
} from './scroll-to-row.js';

const base = { rowTop: 1000, rowHeight: 30, scrollTop: 0, viewportHeight: 300 };
describe('scroll to row', () => {
  it('start align excludes pinned rows via body height', () => {
    expect(gridScrollTopForRow({ ...base, align: 'start' })).toBe(1000);
    expect(
      gridScrollTopForRow({
        ...base,
        align: 'end',
        pinnedTop: 30,
        pinnedBottom: 30,
      }),
    ).toBe(1000 + 30 - 240);
  });
  it('auto does not scroll when visible and scrolls minimally otherwise', () => {
    expect(gridScrollTopForRow({ ...base, rowTop: 100, align: 'auto' })).toBe(
      0,
    );
    expect(gridScrollTopForRow({ ...base, align: 'auto' })).toBe(730);
    expect(
      gridScrollTopForRow({ ...base, scrollTop: 2000, align: 'auto' }),
    ).toBe(1000);
  });
  it('throws typed errors', () => {
    expect(() => gridResolveRow(9, 5, () => undefined)).toThrow(
      GridScrollError,
    );
    expect(() => gridResolveRow('x', 5, () => undefined)).toThrow(
      'unknown row id',
    );
    expect(gridResolveRow('a', 5, () => 3)).toBe(3);
  });
});
