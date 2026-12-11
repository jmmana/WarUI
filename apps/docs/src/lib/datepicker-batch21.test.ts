import { afterEach, expect, test } from 'vitest';
import { batch21Demos } from './datepicker-demos-batch21.js';
import { run } from './datepicker-test-run.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const cases: Array<[string, string, string]> = [
  ['DATE-A26-F01', 'Type "2"', '"seed":"2"'],
  ['DATE-A26-F02', 'Commit by blur', '"by":"blur"'],
  ['DATE-A26-F03', 'Escape twice', 'popup-closed, cancelled, value 2024-03-15'],
  ['DATE-A26-F04', 'Popup open, ArrowDown', 'editor'],
  ['DATE-A26-F06', 'epoch', '1710460800000 -> 2024-03-15'],
  ['DATE-A26-F07', 'Blocked commit', '"ok":false'],
  ['DATE-A26-F08', '12-hour', '1:30 PM'],
  ['DATE-A26-F09', 'Commit with one invalid', 'before start'],
  ['DATE-A26-F10', 'equals', 'equals 2024-03-15: 1 rows'],
  ['DATE-A26-F11', 'Exclusive', '1'],
  ['DATE-A26-F12', 'thisMonth', '"end":"2024-03-31"'],
  ['DATE-A26-F13', 'Type three times fast', 'applied 1 time'],
  ['DATE-A26-F14', 'before, nulls included', '3'],
  ['DATE-A26-F15', 'Preset resolved', '"start":"2024-03-09"'],
  ['DATE-A26-F16', 'Round trip', '"op":"before"'],
  ['DATE-A26-F17', 'Fill by month from Jan 31', '2024-02-29'],
  ['DATE-A26-F18', 'Keep duration', '2024-03-14'],
  [
    'DATE-A26-F19',
    'Pick then navigate',
    '2024-03-10..2024-03-16 | 2024-03-17..2024-03-23',
  ],
  ['DATE-A26-F20', 'Density', '2024-03-02:3'],
  [
    'DATE-A26-F21',
    'Change range',
    'grid:2024-04-01 chart:2024-04-01 kpi:2024-04-01',
  ],
  ['DATE-A26-F22', 'Previous period', '2024-03-01'],
  ['DATE-A26-F23', 'Switch locale', 'Mar 15, 2024'],
  ['DATE-A26-F24', 'Lifecycle', 'Filter applied, 12 rows shown'],
  ['DATE-A26-F25', 'Filter 100k rows', '"misses":28'],
];
test.each(cases)('%s %s', async (id, label, expected) => {
  expect(await run(id, label)).toContain(expected);
});
test('all A26 demos present', () => {
  expect(Object.keys(batch21Demos)).toHaveLength(25);
});
