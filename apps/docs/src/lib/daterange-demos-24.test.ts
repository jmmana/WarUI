import { expect, test } from 'vitest';
import { rangeRuns24 as r } from './daterange-demos-24.js';

test('every A25 demo runs real code', async () => {
  expect(Object.keys(r)).toHaveLength(27);
  for (const run of Object.values(r)) expect(await run()).toBeDefined();
});
test('A25 results', async () => {
  expect(await r['DATE-A25-F14']!()).toMatchObject({
    day: 23,
    irregular: [{ date: '2024-03-10', hours: 23 }],
  });
  expect(await r['DATE-A25-F15']!()).toEqual([
    { date: '2024-11-03', hours: 25 },
  ]);
  expect(await r['DATE-A25-F16']!()).toEqual([-11, 0, 14]);
  expect(await r['DATE-A25-F13']!()).toEqual([
    { start: '2024-03-11', end: '2024-03-14' },
    { start: '2024-03-11', end: '2024-03-14' },
    'rejected',
    'rejected',
  ]);
  expect(await r['DATE-A25-F17']!()).toEqual([true, false, true, 29, 28]);
  expect(await r['DATE-A25-F25']!()).toEqual({ ok: true });
  expect(await r['DATE-A25-F12']!()).toEqual(['2', '20', '202', '2024']);
  expect(await r['DATE-A25-F24']!()).toEqual([
    'unknown event wat',
    'wat: reversed range',
  ]);
  expect(await r['DATE-A25-F04']!()).toEqual([]);
  expect(await r['DATE-A25-F18']!()).toEqual([]);
});
