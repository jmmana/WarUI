import { expect, test } from 'vitest';
import { rangeRuns26 as r } from './daterange-demos-26.js';

test('every A27 demo runs real code', async () => {
  expect(Object.keys(r)).toHaveLength(25);
  for (const run of Object.values(r)) expect(await run()).toBeDefined();
});
test('A27 results', async () => {
  expect(await r['DATE-A27-F01']!()).toEqual({ requests: 0 });
  expect(await r['DATE-A27-F08']!()).toBe('<b>5</b>y');
  expect(await r['DATE-A27-F10']!()).toEqual({
    value: { min: '2024-01-01' },
    issues: ['value: invalid date', 'max: invalid date', 'other: invalid date'],
  });
  expect(await r['DATE-A27-F12']!()).toMatchObject([
    { status: 'conflict' },
    { status: 'nothing-selectable' },
    { status: 'ok' },
  ]);
  expect(await r['DATE-A27-F14']!()).toEqual({
    out: { a: { b: 1, c: 2 } },
    polluted: 'no',
  });
  expect(await r['DATE-A27-F15']!()).toEqual([
    '2024-03-05',
    'rejected',
    'rejected',
    'rejected',
  ]);
  expect(await r['DATE-A27-F16']!()).toBe('2024-03-05');
  expect(await r['DATE-A27-F17']!()).toEqual({ runs: 1 });
  expect(await r['DATE-A27-F18']!()).toEqual({ leaked: 0 });
  expect(await r['DATE-A27-F21']!()).toEqual({ ok: false, errors: 1 });
  expect(await r['DATE-A27-F22']!()).toEqual({
    original: '2024-03-15',
    copy: '2024-03-01',
  });
  expect(await r['DATE-A27-F23']!()).toEqual([
    ['2024-03-11', ''],
    ['', ''],
  ]);
  expect(await r['DATE-A27-F24']!()).toEqual({
    months: 12,
    presets: 0,
    maxRangeDays: 3660,
  });
  expect(await r['DATE-A27-F25']!()).toEqual({
    passed: 4,
    total: 4,
    failed: [],
  });
});
