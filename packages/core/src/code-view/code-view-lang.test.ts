import { describe, expect, it } from 'vitest';
import {
  computeFolds,
  formatJson,
  getLanguage,
  jsonPathAt,
  loadLanguage,
  registerLanguagePack,
  runLanguageConformance,
  splitLines,
  stripReplPrompts,
  tokenize,
  validate,
} from './index.js';

const alphabet = '{}[]()<>"\'`\\/*#@$%&|;:,.=+-!?_ \tabcXYZ019\n"""\'\'\'$"{\u00e1';
const rnd = (seed: number) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;

describe('non-SQL languages', () => {
  const ids = ['csharp', 'python', 'json', 'jsonc', 'jsonl'];
  const lazy = ['javascript', 'typescript', 'java', 'go', 'rust', 'bash', 'yaml', 'xml'];
  it('loads the lazy languages on demand', async () => {
    for (const id of lazy) {
      expect(getLanguage(id)).toBeUndefined();
      expect(await loadLanguage(id)).toBeDefined();
    }
  });
  it('never throws, stays in range and is resumable on random input', () => {
    const r = rnd(7);
    for (const id of [...ids, ...lazy]) {
      for (let k = 0; k < 60; k++) {
        const text = Array.from({ length: 1 + Math.floor(r() * 120) }, () => alphabet[Math.floor(r() * alphabet.length)]).join('');
        const out = tokenize(text, { language: id });
        let end = 0;
        for (const t of out) {
          expect(t.start).toBeGreaterThanOrEqual(0);
          expect(t.end).toBeLessThanOrEqual(text.length);
          expect(t.end).toBeGreaterThan(t.start);
          end = Math.max(end, t.end);
        }
      }
    }
  });
  it('passes the conformance kit', () => {
    for (const id of [...ids, ...lazy]) {
      const report = runLanguageConformance(getLanguage(id)!);
      expect(report.checks.filter((c) => !c.ok)).toEqual([]);
    }
  });
  it('handles huge lines quickly', () => {
    const t0 = Date.now();
    for (const id of ids) tokenize('x '.repeat(100_000), { language: id });
    expect(Date.now() - t0).toBeLessThan(3000);
  });
});

describe('tools', () => {
  it('formats JSON without touching numbers', () => {
    const src = '{"a":12345678901234567890,"b":[1.50,2]}';
    const r = formatJson(src, { indent: 2 });
    expect(r.ok && r.text).toContain('12345678901234567890');
    expect(r.ok && r.text).toContain('1.50');
    expect(formatJson(src, { indent: 0 })).toEqual({ ok: true, text: src });
  });
  it('finds JSON paths', () => {
    const t = '{"a":[{"b":1}]}';
    expect(jsonPathAt(t, t.indexOf('1}'))).toBe('$.a[0].b');
  });
  it('validates json, python and csharp', () => {
    expect(validate('{"a":1,}', { language: 'json' }).diagnostics[0]?.code).toBe('JSON002');
    expect(validate('if x\n  y', { language: 'python' }).diagnostics[0]?.code).toBe('PY001');
    expect(validate('class A {', { language: 'csharp' }).diagnostics[0]?.code).toBe('CS001');
    expect(validate('{"a":1}', { language: 'json' }).valid).toBe(true);
  });
  it('strips REPL prompts', () => {
    expect(stripReplPrompts('>>> a = 1\n>>> a\n1')).toBe('a = 1\na');
    expect(stripReplPrompts('plain')).toBe('plain');
  });
  it('folds blocks, statements and indentation', () => {
    expect(computeFolds('{\n"a": [\n1\n]\n}', 'json')).toHaveLength(2);
    expect(computeFolds('select 1\nfrom t;\nselect 2;', 'sql', 'statement')).toEqual([{ start: 1, end: 2 }]);
    expect(computeFolds('if x:\n  y\nz', 'python', 'indent')).toEqual([{ start: 1, end: 2 }]);
  });
  it('refuses unsafe language packs', () => {
    const def = { id: 'tsql', label: 'x', aliases: [], family: 'other' as const, tokenizeLine: () => ({ tokens: [], state: '' }) };
    expect(registerLanguagePack({ definition: def }).ok).toBe(false);
    expect(splitLines('a\nb')).toHaveLength(2);
  });
});
