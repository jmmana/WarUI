import { describe, expect, it } from 'vitest';
import {
  matchGridBigInt,
  parseGridBigIntOperand,
  serializeGridFilterOperand,
} from './bigint-filters.js';

describe('bigint filters', () => {
  it('stays exact beyond 2^53', () => {
    const a = parseGridBigIntOperand('9007199254740993') ?? 0n;
    expect(matchGridBigInt(9007199254740992n, 'lt', a)).toBe(true);
    expect(matchGridBigInt(a, 'eq', 9007199254740993n)).toBe(true);
    expect(Number(9007199254740993n) === Number(9007199254740992n)).toBe(true);
  });
  it('parses and serialises', () => {
    expect(parseGridBigIntOperand('1_000')).toBe(1000n);
    expect(parseGridBigIntOperand('1.5')).toBeUndefined();
    expect(serializeGridFilterOperand(12n)).toBe('12n');
  });
});
