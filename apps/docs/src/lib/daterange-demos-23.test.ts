import { expect, test } from 'vitest';
import { rangeRuns23 as r } from './daterange-demos-23.js';

test('every A24 demo runs real code', async () => {
  expect(Object.keys(r)).toHaveLength(25);
  for (const run of Object.values(r)) expect(await run()).toBeDefined();
});
test('A24 results', async () => {
  expect(await r['DATE-A24-F06']!()).toEqual({ renders: 2 });
  expect(await r['DATE-A24-F07']!()).toEqual([true, false]);
  expect(await r['DATE-A24-F08']!()).toEqual(['2024-03-14']);
  expect(await r['DATE-A24-F09']!()).toEqual([5]);
  expect(await r['DATE-A24-F14']!()).toEqual({ evaluations: 6 });
  expect(await r['DATE-A24-F15']!()).toEqual({ old: 'aborted', fresh: 'new' });
  expect(await r['DATE-A24-F25']!()).toEqual({ before: 2, after: 0 });
  expect(await r['DATE-A24-F20']!()).toEqual({ formatters: 1 });
});
