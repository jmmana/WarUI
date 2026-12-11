import { afterEach, expect, test } from 'vitest';
import { batch18Demos } from './datepicker-demos-batch18.js';
import { run } from './datepicker-test-run.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const cases: Array<[string, string, string]> = [
  ['DATE-A23-F02', 'Instance override', 'dayjs'],
  ['DATE-A23-F03', 'Conformance', '8 of 8 pass'],
  ['DATE-A23-F05', 'Missing plugin', 'customParseFormat'],
  ['DATE-A23-F08', 'Native syntax', 'dd/LL/yyyy'],
  ['DATE-A23-F09', 'Feb 30', '[null,null,null,null,null]'],
  ['DATE-A23-F10', 'Spanish', 'marzo'],
  ['DATE-A23-F14', 'On min boundary', '[false,false,false,false,false]'],
  ['DATE-A23-F18', 'Apia (skipped day)', '"skipped":true'],
  ['DATE-A23-F19', 'Compare', 'all adapters match'],
  ['DATE-A23-F20', 'Missing entry', '"ok":false'],
  ['DATE-A23-F21', 'Load', 'loading > ready'],
  ['DATE-A23-F23', 'Broken adapter', 'conformant false'],
  ['DATE-A23-F25', 'Isolated', 'UTC'],
  ['DATE-A23-F26', 'date-fns refuses', 'does not support'],
  ['DATE-A23-F27', 'Trace three calls', 'addDays(2024-01-01,1)'],
];
test.each(cases)('%s %s', async (id, label, expected) => {
  expect(await run(id, label)).toContain(expected);
});
test('all A23 demos present', () => {
  expect(Object.keys(batch18Demos)).toHaveLength(23);
});
