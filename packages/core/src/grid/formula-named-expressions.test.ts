import { describe, expect, it } from 'vitest';
import { createNamedExpressions } from './formula-named-expressions.js';

describe('named expressions', () => {
  it('adds, resolves and removes', () => {
    const n = createNamedExpressions();
    n.add('Rate', '0.19');
    expect(n.resolve('Rate')).toBe('0.19');
    n.remove('Rate');
    expect(n.resolve('Rate')).toBeUndefined();
  });
  it('prefers sheet scope and expands', () => {
    const n = createNamedExpressions();
    n.add('Rate', '0.19');
    n.add('Rate', '0.21', 'Sheet2');
    expect(n.expand('=A1*Rate', 'Sheet2')).toBe('=A1*(0.21)');
    expect(n.expand('=A1*Rate')).toBe('=A1*(0.19)');
  });
  it('rejects invalid and duplicate names', () => {
    const n = createNamedExpressions();
    expect(() => n.add('A1', 'x')).toThrow();
    n.add('X', '1');
    expect(() => n.add('X', '2')).toThrow();
  });
});
