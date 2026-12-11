import { describe, expect, it } from 'vitest';
import { tokenize } from './index.js';

const texts = (code: string, language: string) =>
  tokenize(code, { language }).map((t) => [
    code.slice(t.start, t.end),
    t.category,
    t.modifiers.join('.'),
  ]);

describe('dialect lexer additions', () => {
  it('keeps a range operator out of numbers', () => {
    const t = texts('FOR i IN 1..3', 'plsql').map((x) => x[0]);
    expect(t).toContain('1');
    expect(t).toContain('3');
    expect(t).not.toContain('1.');
  });
  it('charset introducer stays attached only in MySQL', () => {
    expect(texts("_utf8mb4'x'", 'mysql')[0]).toEqual([
      "_utf8mb4'x'",
      'string',
      'prefixed.introducer',
    ]);
    expect(texts("_utf8mb4'x'", 'sql')[0]![1]).not.toBe('string');
  });
  it('ansi quotes turn double quotes into identifiers', () => {
    expect(texts('"a"', 'mysql')[0]![1]).toBe('string');
    expect(texts('"a"', 'mysql-ansi')[0]![1]).toBe('identifier-quoted');
  });
  it('oracle syntax is off outside plsql', () => {
    expect(texts('a(+)', 'sql').some((x) => x[2] === 'outer-join')).toBe(false);
    expect(texts('x%TYPE', 'sql').some((x) => x[2] === 'attribute')).toBe(
      false,
    );
  });
  it('psql meta only at the start of a line', () => {
    expect(texts('\\dt', 'plpgsql')[0]).toEqual([
      '\\dt',
      'keyword-control',
      'meta',
    ]);
    expect(texts('  \\dt', 'plpgsql').some((x) => x[2] === 'meta')).toBe(true);
    expect(texts('a \\ b', 'plpgsql').some((x) => x[2] === 'meta')).toBe(false);
  });
});
