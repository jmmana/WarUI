import { expect, it, vi } from 'vitest';
import {
  createGridPatternFilter,
  escapeRegexLiteral,
  inspectRegexPattern,
} from './pattern-filter.js';

// Known catastrophic classes: nested quantifiers, quantified alternation, overlapping alternation.
const catastrophic: [string, string][] = [
  ['(a+)+$', 'nested-quantifier'],
  ['(a*)*b', 'nested-quantifier'],
  ['(a+)*', 'nested-quantifier'],
  ['(.*a){20}', 'nested-quantifier'],
  ['(.*a)+', 'nested-quantifier'],
  ['(a|a)*$', 'quantified-alternation'],
  ['(a|aa)+$', 'quantified-alternation'],
  ['(\\w+\\s?)*$', 'nested-quantifier'],
  ['([a-z]+)*x', 'nested-quantifier'],
  ['((a+))+', 'nested-quantifier'],
  ['(?:a+)+', 'nested-quantifier'],
  ['(a+){2,}', 'nested-quantifier'],
  ['(a)\\1+', 'backreference'],
  ['a+a+a+a+a+a+', 'too-many-quantifiers'],
  ['a{1,100000}', 'repeat-too-large'],
];
it.each(catastrophic)('rejects %s', (pattern, code) => {
  expect(inspectRegexPattern(pattern)?.code).toBe(code);
});

it('accepts ordinary patterns', () => {
  for (const p of [
    '^ab+c',
    'foo|bar',
    '(foo|bar)baz',
    '[a-z]+@[a-z]+\\.com',
    '\\d{3}-\\d{4}',
    '(ab)?c',
    '[(a+)+]',
  ])
    expect(inspectRegexPattern(p)).toBeUndefined();
});

it('limits length and treats an escaped quantifier as literal', () => {
  expect(inspectRegexPattern('a'.repeat(201))?.code).toBe('too-long');
  expect(inspectRegexPattern('a'.repeat(30), { maxLength: 20 })?.code).toBe(
    'too-long',
  );
  expect(inspectRegexPattern('(a\\+)+')).toBeUndefined();
  expect(
    inspectRegexPattern('(a+)+', { rejectNestedQuantifiers: false }),
  ).toBeUndefined();
  expect(inspectRegexPattern('(a')?.code).toBe('invalid-syntax');
});

it('contains mode escapes metacharacters and is the default', () => {
  const f = createGridPatternFilter();
  expect(f.mode).toBe('contains');
  const compiled = f.compile('(a+)+$');
  expect(compiled.ok && compiled.matches('x(a+)+$y')).toBe(true);
  expect(compiled.ok && compiled.matches('aaaa')).toBe(false);
  expect(escapeRegexLiteral('a.b*c')).toBe('a\\.b\\*c');
  expect(f.compile('')).toMatchObject({ ok: true });
});

it('regex mode reports rejections and invalid syntax', () => {
  const onFilterRejected = vi.fn();
  const f = createGridPatternFilter({ mode: 'regex', onFilterRejected });
  expect(f.compile('(a+)+$')).toMatchObject({
    ok: false,
    code: 'nested-quantifier',
  });
  expect(f.compile('[')).toMatchObject({ ok: false, code: 'invalid-syntax' });
  expect(onFilterRejected).toHaveBeenCalledTimes(2);
  const ok = f.compile('^Ab');
  expect(ok.ok && ok.matches('abc')).toBe(true);
});

it('filters 100k rows in chunks that yield, and stops at the time budget', async () => {
  const rows = Array.from({ length: 100_000 }, (_, i) => `row ${i}`);
  const yields = vi.fn(async () => {});
  const f = createGridPatternFilter({
    mode: 'regex',
    yieldToMain: yields,
    regex: { timeBudgetMs: 10_000 },
  });
  const run = await f.filter(rows, (r) => r, '^row 9999\\d$');
  expect(run.complete).toBe(true);
  expect(run.rows).toHaveLength(10);
  expect(yields.mock.calls.length).toBeGreaterThan(100);

  let clock = 0;
  const slow = createGridPatternFilter({
    mode: 'regex',
    chunkSize: 100,
    now: () => (clock += 60),
    yieldToMain: async () => {},
    regex: { timeBudgetMs: 50 },
  });
  const partial = await slow.filter(rows, (r) => r, 'row');
  expect(partial.complete).toBe(false);
  expect(partial.reason).toBe('time-budget');
  expect(partial.scanned).toBeLessThan(rows.length);
  expect(partial.message).toMatch(/simpler pattern/u);
});

it('returns the rejection without scanning and supports abort', async () => {
  const f = createGridPatternFilter({
    mode: 'regex',
    chunkSize: 1,
    yieldToMain: async () => {},
  });
  const rejected = await f.filter(['a'], (r) => r, '(a+)+$');
  expect(rejected.rejection?.code).toBe('nested-quantifier');
  expect(rejected.scanned).toBe(0);
  const signal = { aborted: false };
  const rows = ['a', 'b', 'c'];
  const run = await f.filter(
    rows,
    (r) => {
      signal.aborted = true;
      return r;
    },
    'a|b|c',
    signal,
  );
  expect(run).toMatchObject({ complete: false, reason: 'aborted' });
});

it('rejects an unknown mode', () => {
  expect(() => createGridPatternFilter({ mode: 'glob' as never })).toThrow(
    TypeError,
  );
});
