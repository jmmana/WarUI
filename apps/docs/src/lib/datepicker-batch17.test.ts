import { afterEach, expect, test } from 'vitest';
import { batch17Demos } from './datepicker-demos-batch17.js';
import { run } from './datepicker-test-run.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const cases: Array<[string, string, string]> = [
  ['DATE-A22-F02', 'Select 18th', 'value 2024-03-18'],
  ['DATE-A22-F02', 'Select past maxDate', 'accepted: false'],
  ['DATE-A22-F06', '12-hour, 15 min', 'minute:4'],
  ['DATE-A22-F08', 'de-DE order', 'day/month/year'],
  ['DATE-A22-F08', 'Feb 30', 'invalid'],
  ['DATE-A22-F09', 'Reject hour 25', 'accepted: false'],
  ['DATE-A22-F10', 'Range names', '"from"'],
  ['DATE-A22-F12', 'Navigate', '2024-04'],
  ['DATE-A22-F19', 'Open, dismiss', 'focus calendar > focus field'],
  ['DATE-A22-F22', 'Arrow down', '2024-03-22'],
  ['DATE-A22-F25', 'Next week', '2024-03-18'],
  ['DATE-A22-F26', 'Broken composition', 'multiple-tab-stops'],
];
test.each(cases)('%s %s', async (id, label, expected) => {
  expect(await run(id, label)).toContain(expected);
});
test('every A22 demo has an example', () => {
  expect(Object.keys(batch17Demos)).toHaveLength(16);
});
test('matrix passes', async () => {
  expect(await run('DATE-A22-F27', 'Run matrix')).toContain('0 fail');
});
