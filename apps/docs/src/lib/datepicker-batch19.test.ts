import { afterEach, expect, test } from 'vitest';
import { batch19Demos } from './datepicker-demos-batch19.js';
import { run } from './datepicker-test-run.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const cases: Array<[string, string, string]> = [
  ['DATE-A24-F01', 'Closed', 'created 0'],
  ['DATE-A24-F02', 'Measure open', '"interactive"'],
  ['DATE-A24-F03', 'Render three times', '"hits":2'],
  ['DATE-A24-F04', 'Navigate', 'header, grid'],
  ['DATE-A24-F05', 'Next month', '"reused":42'],
  ['DATE-A24-F08', 'Overscan 8', '26'],
  ['DATE-A24-F09', 'One call for March', '1 call'],
  [
    'DATE-A24-F12',
    'Navigate twice quickly',
    'first: discarded, second: 2024-05',
  ],
  ['DATE-A24-F13', 'Prefetch around March', '2024-02, 2024-04'],
  ['DATE-A24-F15', 'Load es twice, then fr', '2 loads'],
  ['DATE-A24-F17', 'Over budget', '["core"]'],
  ['DATE-A24-F19', '500 lazy pickers', 'popups created 0'],
  ['DATE-A24-F20', 'Open three inputs', 'popups 1'],
  ['DATE-A24-F21', 'Focus input', 'loaded 1 time'],
  ['DATE-A24-F22', 'idle', 'scheduled'],
  ['DATE-A24-F23', 'Reduced motion', '"enabled":false'],
  ['DATE-A24-F24', '100 rounds', 'always 0'],
  ['DATE-A24-F25', 'Regression', '["open"]'],
];
test.each(cases)('%s %s', async (id, label, expected) => {
  expect(await run(id, label)).toContain(expected);
});
test.each(['DATE-A24-F26', 'DATE-A24-F27'])('%s matrix', async (id) => {
  expect(await run(id, 'Run matrix')).toContain('0 fail');
});
test('all A24 demos present', () => {
  expect(Object.keys(batch19Demos)).toHaveLength(25);
});
