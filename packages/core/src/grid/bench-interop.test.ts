import { describe, expect, it } from 'vitest';
import {
  interopOutputsMatch,
  interopOverheadPercent,
  interopTable,
} from './bench-interop.js';

describe('interop', () => {
  it('computes overhead against vanilla', () => {
    expect(interopOverheadPercent(100, 120)).toBe(20);
    expect(interopTable({ vanilla: 100, react: 110 })[1]).toEqual({
      target: 'react',
      ms: 110,
      overheadPercent: 10,
    });
    expect(interopTable({ react: 110 })).toEqual([]);
  });
  it('compares rendered text', () => {
    expect(interopOutputsMatch({ vanilla: 'a', react: 'a' })).toBe(true);
    expect(interopOutputsMatch({ vanilla: 'a', vue: 'b' })).toBe(false);
  });
});
