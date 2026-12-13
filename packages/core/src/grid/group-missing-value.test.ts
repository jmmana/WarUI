import { describe, expect, it } from 'vitest';
import {
  gridGroupWithMissing,
  gridIsMissingGroupValue,
} from './group-missing-value.js';

const rows = [
  { g: 'b', v: 1 },
  { g: null, v: 10 },
  { g: 'a', v: 2 },
];
describe('missing group value', () => {
  it('detects missing', () => {
    expect(gridIsMissingGroupValue('')).toBe(true);
    expect(gridIsMissingGroupValue(0)).toBe(false);
  });
  it('bucket sorts last', () => {
    const r = gridGroupWithMissing(rows, 'g', 'group', 'v');
    expect(r.groups.map((g) => g.key)).toEqual(['a', 'b', '(none)']);
    expect(r.total).toBe(13);
  });
  it('hide excludes from totals', () => {
    const r = gridGroupWithMissing(rows, 'g', 'hide', 'v');
    expect(r.hidden).toBe(1);
    expect(r.total).toBe(3);
  });
});
