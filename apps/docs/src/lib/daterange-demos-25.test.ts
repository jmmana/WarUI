import { expect, test } from 'vitest';
import { rangeRuns25 as r } from './daterange-demos-25.js';

test('every A26 demo runs real code', async () => {
  expect(Object.keys(r)).toHaveLength(25);
  for (const run of Object.values(r)) expect(await run()).toBeDefined();
});
test('A26 results', async () => {
  expect(await r['DATE-A26-F09']!()).toEqual({
    selection: 'range',
    locale: 'de-DE',
  });
  expect(await r['DATE-A26-F04']!()).toMatchObject({
    percent: 100,
    missing: [],
  });
  expect(await r['DATE-A26-F11']!()).toEqual([
    { code: 'W001', option: 'min' },
    { code: 'W002', option: 'rangeLengthMin' },
  ]);
  expect(await r['DATE-A26-F13']!()).toEqual([
    { option: 'selction', suggestion: 'selection' },
    { option: 'zzz', suggestion: undefined },
  ]);
  expect(await r['DATE-A26-F16']!()).toEqual([
    { start: '2024-03-11', end: '2024-03-14' },
    {},
  ]);
  expect(await r['DATE-A26-F19']!()).toBe('picker({ min: a, max: b })');
  expect(await r['DATE-A26-F20']!()).toMatchObject({
    report: { changes: 1, manualReview: [2] },
  });
  expect(await r['DATE-A26-F22']!()).toBe(1200);
  expect(await r['DATE-A26-F23']!()).toMatchObject({ index: 4 });
  expect(await r['DATE-A26-F25']!()).toHaveLength(4);
  expect(await r['DATE-A26-F10']!()).toEqual([
    { label: 'ends ordered', passed: true },
    { label: 'fails safely', passed: false },
  ]);
});
