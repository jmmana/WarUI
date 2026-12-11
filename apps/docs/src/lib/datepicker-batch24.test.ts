import { afterEach, expect, test } from 'vitest';
import { batch24Demos } from './datepicker-demos-batch24.js';
import { run } from './datepicker-test-run.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const cases: Array<[string, string, string]> = [
  ['DATE-A29-F02', 'Default', '&lt;img'],
  ['DATE-A29-F03', 'Offending source', 'eval'],
  ['DATE-A29-F04', 'Position vars', '"--war-popup-x":"120px"'],
  ['DATE-A29-F05', 'Control: request made', 'clean false'],
  ['DATE-A29-F10', '9999-12-31 + 1', 'null'],
  ['DATE-A29-F14', '100,000 characters', 'too-long'],
  ['DATE-A29-F15', 'Malformed', 'false'],
  ['DATE-A29-F16', 'With policy', '"kind":"trusted"'],
  ['DATE-A29-F17', 'javascript: url', 'null'],
  ['DATE-A29-F19', 'In memory', '["2024-03-16","2024-03-15"]'],
  ['DATE-A29-F21', 'Merge hostile JSON', 'host polluted: undefined'],
  ['DATE-A29-F22', 'With hook', 'Skipped'],
  ['DATE-A29-F23', 'No custom elements', 'native-input'],
  ['DATE-A29-F24', 'Auckland midnight', '2025-01-01'],
  ['DATE-A29-F25', 'Run corpus', '8/8'],
];
test.each(cases)('%s %s', async (id, label, expected) => {
  expect(await run(id, label)).toContain(expected);
});
test('matrix', async () => {
  expect(await run('DATE-A29-F26', 'Run matrix')).toContain('0 fail');
});
test('all A29 demos present', () => {
  expect(Object.keys(batch24Demos)).toHaveLength(16);
});
