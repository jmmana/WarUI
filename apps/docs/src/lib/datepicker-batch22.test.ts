import { afterEach, expect, test } from 'vitest';
import { batch22Demos } from './datepicker-demos-batch22.js';
import { run } from './datepicker-test-run.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const cases: Array<[string, string, string]> = [
  ['DATE-A27-F01', 'Prefix "start"', 'start-war-datepicker-popup'],
  ['DATE-A27-F06', 'Auckland', '2024-03-16'],
  ['DATE-A27-F07', 'New York fall back', '"pass":true'],
  [
    'DATE-A27-F08',
    'selectDate then getSelected',
    '2024-03-15 | [testing-library] selectDate(2024-03-15)',
  ],
  ['DATE-A27-F09', 'selectDate then getSelected', '[playwright]'],
  ['DATE-A27-F10', 'selectDate then getSelected', '[cypress]'],
  [
    'DATE-A27-F11',
    'Expand script',
    'ArrowRight ArrowRight ArrowRight PageDown Enter',
  ],
  ['DATE-A27-F14', 'Broken error state', 'error-linked'],
  ['DATE-A27-F15', 'Record', '"at":1050'],
  ['DATE-A27-F16', 'Order', 'input > trigger > today'],
  ['DATE-A27-F17', 'Changed', '5'],
  ['DATE-A27-F18', 'ar-EG', '"dir":"rtl"'],
  ['DATE-A27-F19', 'Trigger at 10,20', '"y":56'],
  ['DATE-A27-F21', 'Broken parser', '1/4 pass'],
  ['DATE-A27-F22', 'Seed 1', '"violations":[]'],
  ['DATE-A27-F23', 'Check', 'true'],
  ['DATE-A27-F24', 'Diff', '"breaking":["option:value"]'],
  ['DATE-A27-F25', 'Gaps', 'ranges:e2e'],
  ['DATE-A27-F26', 'Stale entries', 'Safari/iOS+VoiceOver'],
];
test.each(cases)('%s %s', async (id, label, expected) => {
  expect(await run(id, label)).toContain(expected);
});
test('all A27 demos present', () => {
  expect(Object.keys(batch22Demos)).toHaveLength(19);
});
