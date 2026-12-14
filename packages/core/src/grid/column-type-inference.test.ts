import { describe, expect, it } from 'vitest';
import {
  inferGridColumnType,
  inferGridColumnTypes,
} from './column-type-inference.js';

describe('type inference', () => {
  it('infers basic types', () => {
    expect(inferGridColumnType([1, '2', null])).toBe('number');
    expect(inferGridColumnType([true, 'false'])).toBe('boolean');
    expect(inferGridColumnType(['2024-01-02'])).toBe('date');
    expect(inferGridColumnType([1, 'x'])).toBe('string');
    expect(inferGridColumnType([])).toBe('string');
  });
  it('infers per column and notifies', () => {
    const seen: string[] = [];
    expect(
      inferGridColumnTypes([{ a: 1, b: 'x' }], (f, t) =>
        seen.push(`${f}:${t}`),
      ),
    ).toEqual({ a: 'number', b: 'string' });
    expect(seen).toEqual(['a:number', 'b:string']);
  });
});
