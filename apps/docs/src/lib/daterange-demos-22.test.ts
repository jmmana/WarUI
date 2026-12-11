import { expect, test } from 'vitest';
import { rangeRuns22 } from './daterange-demos-22.js';

test('every A23 demo runs real code', async () => {
  expect(Object.keys(rangeRuns22)).toHaveLength(25);
  for (const run of Object.values(rangeRuns22))
    expect(await run()).toBeDefined();
});
test('A23 results', async () => {
  const r = rangeRuns22;
  const all = (await r['DATE-A23-F08']!()) as { payload: unknown }[];
  expect(new Set(all.map((a) => JSON.stringify(a.payload))).size).toBe(1);
  expect(await r['DATE-A23-F13']!()).toEqual({
    calls: 2,
    loaded: [true, false],
  });
  expect(await r['DATE-A23-F17']!()).toEqual([true, false]);
  expect(await r['DATE-A23-F22']!()).toEqual(['eval', 'inner-html']);
  expect(await r['DATE-A23-F25']!()).toMatchObject({ equal: false });
  expect(await r['DATE-A23-F21']!()).toEqual(['popover', 'anchor-positioning']);
});
