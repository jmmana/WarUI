import { describe, expect, it } from 'vitest';
import { formatGridJson } from './json-formatter.js';

describe('json formatter', () => {
  it('formats compact, indented and capped', () => {
    expect(formatGridJson({ a: 1 })).toBe('{"a":1}');
    expect(formatGridJson({ a: 1 }, { indent: 2 })).toBe('{\n  "a": 1\n}');
    expect(formatGridJson({ a: 'long text' }, { maxLength: 8 })).toBe(
      '{"a":"lo…',
    );
  });
  it('survives cycles and bigint', () => {
    const o: Record<string, unknown> = { n: 10n };
    o.self = o;
    expect(formatGridJson(o)).toBe('{"n":"10","self":"[Circular]"}');
    expect(formatGridJson(undefined)).toBe('undefined');
  });
});
