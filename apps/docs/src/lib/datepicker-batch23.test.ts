import { afterEach, expect, test } from 'vitest';
import { batch23Demos } from './datepicker-demos-batch23.js';
import { run } from './datepicker-test-run.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const cases: Array<[string, string, string]> = [
  ['DATE-A28-F01', 'Option types', "mode: 'single' | 'range' | 'multiple'"],
  ['DATE-A28-F02', 'epoch', 'number 1710460800000'],
  ['DATE-A28-F03', 'range with string', 'false'],
  [
    'DATE-A28-F04',
    'Select a day',
    '2. war-value-change {previousValue,source,value}',
  ],
  ['DATE-A28-F05', 'Incomplete', 'parse'],
  ['DATE-A28-F08', 'Search "zone"', 'timeZone'],
  ['DATE-A28-F10', 'HTML', '<war-date-picker mode="range" disabled>'],
  ['DATE-A28-F12', 'Run checklist', '"pass":true'],
  ['DATE-A28-F14', 'Round trip', '"locale":"es"'],
  ['DATE-A28-F15', 'Export', 'package.json, tsconfig.json'],
  ['DATE-A28-F18', 'react-datepicker props', 'use "value"'],
  ['DATE-A28-F19', 'Use prop three times', '1 warning'],
  ['DATE-A28-F20', 'Removed', 'major'],
  ['DATE-A28-F21', '1.5.0', '1.2.0'],
  ['DATE-A28-F22', 'selectDate', '2024-03-15'],
  ['DATE-A28-F23', 'Scripted session', 'clean true'],
  ['DATE-A28-F24', 'Copyleft control', 'GPL-3.0'],
  ['DATE-A28-F25', 'Run matrix', '"allPass":true'],
];
test.each(cases)('%s %s', async (id, label, expected) => {
  expect(await run(id, label)).toContain(expected);
});
test('matrix', async () => {
  expect(await run('DATE-A28-F26', 'Run matrix')).toContain('0 fail');
});
test('all A28 demos present', () => {
  expect(Object.keys(batch23Demos)).toHaveLength(24);
});
