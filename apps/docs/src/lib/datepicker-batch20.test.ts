import { afterEach, expect, test } from 'vitest';
import { batch20Demos } from './datepicker-demos-batch20.js';
import { run } from './datepicker-test-run.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const cases: Array<[string, string, string]> = [
  ['DATE-A25-F01', 'Change event per framework', '"wc":"war-change"'],
  ['DATE-A25-F03', 'Prop name', 'min-date'],
  ['DATE-A25-F05', 'bind:value', 'notified 1x'],
  ['DATE-A25-F07', 'Round trip', '2024-03-15'],
  ['DATE-A25-F10', 'Drive handle', '"value":null'],
  ['DATE-A25-F13', 'Cleared required', '"valueMissing":true'],
  ['DATE-A25-F14', 'Sunday disabled', 'warDateDisabledDays'],
  ['DATE-A25-F16', 'Render twice', 'identical'],
  ['DATE-A25-F17', 'Auckland vs UTC', 'Auckland 2024-03-16'],
  ['DATE-A25-F18', 'Before mount', 'null'],
  ['DATE-A25-F20', 'With function and Date', '["onChange","min"]'],
  ['DATE-A25-F21', 'Render', 'shadowrootmode'],
  ['DATE-A25-F22', 'none + open', 'true'],
  ['DATE-A25-F23', 'Date to RSC', 'rsc-unserializable'],
  ['DATE-A25-F25', 'One diverges', '["vue"]'],
  ['DATE-A25-F26', 'Conflict', 'already defined'],
];
test.each(cases)('%s %s', async (id, label, expected) => {
  expect(await run(id, label)).toContain(expected);
});
test('matrix', async () => {
  expect(await run('DATE-A25-F27', 'Run matrix')).toContain('0 fail');
});
test('all A25 demos present', () => {
  expect(Object.keys(batch20Demos)).toHaveLength(26);
});
