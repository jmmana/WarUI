import { describe, expect, it } from 'vitest';
import {
  compareGridBigInt,
  parseGridBigInt,
  serializeGridBigInt,
} from './bigint-column.js';

describe('bigint column', () => {
  it('parses exactly beyond 2^53', () => {
    expect(parseGridBigInt('9007199254740993')).toBe(9007199254740993n);
    expect(parseGridBigInt('1,000')).toBe(1000n);
    expect(parseGridBigInt('1.5')).toBeUndefined();
  });
  it('serialises and compares', () => {
    expect(serializeGridBigInt(123n)).toBe('123');
    expect(
      ['9007199254740993', '9007199254740992']
        .map((s) => BigInt(s))
        .sort(compareGridBigInt)[0],
    ).toBe(9007199254740992n);
  });
});
