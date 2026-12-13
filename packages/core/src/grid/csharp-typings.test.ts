import { describe, expect, it } from 'vitest';
import {
  gridCSharpExpressionPath,
  gridCSharpTypings,
} from './csharp-typings.js';

describe('csharp typings', () => {
  it('resolves expressions to the TS path', () => {
    expect(gridCSharpExpressionPath('o => o.Customer.Name')).toBe(
      'customer.name',
    );
    expect(() => gridCSharpExpressionPath('o => Foo(o)')).toThrow();
  });
  it('emits nullable-aware C# and documents exclusions', () => {
    const r = gridCSharpTypings(
      'WarGridOptions',
      [
        { name: 'height', type: 'number', nullable: true },
        { name: 'label', type: 'string' },
        { name: 'onReady', type: 'boolean' },
      ],
      ['onReady'],
    );
    expect(r.source).toContain('public double? Height { get; init; }');
    expect(r.source).toContain('public string Label { get; init; }');
    expect(r.mapping).toEqual([
      ['height', 'Height'],
      ['label', 'Label'],
    ]);
    expect(r.missing).toEqual(['onReady']);
  });
});
