import { afterEach, expect, test } from 'vitest';
import { batch16Demos } from './datepicker-demos-batch16.js';
import { run } from './datepicker-test-run.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const cases: Array<[string, string, string]> = [
  ['DATE-A01-F12', 'To PlainDate', '2024-03-15'],
  ['DATE-A01-F12', 'Instant without Temporal', 'polyfill'],
  ['DATE-A01-F22', 'Controlled change', 'value stays a'],
  ['DATE-A01-F23', 'v-model.epoch', 'epoch'],
  ['DATE-A01-F24', 'Drive accessor', '"touched":true'],
  ['DATE-A03-F18', 'appendTo inline', '"escapesClipping":false'],
  ['DATE-A03-F27', 'Escape', 'left calendar'],
  ['DATE-A05-F08', 'Partial, emit on', '"end":null'],
  ['DATE-A05-F12', '2024-12-30', '2025-W01'],
  ['DATE-A16-F28', 'One untested', '"conformant":false'],
  ['DATE-A18-F26', 'Who wins', 'app'],
];
test.each(cases)('%s %s', async (id, label, expected) => {
  expect(await run(id, label)).toContain(expected);
});

test.each(
  Object.keys(batch16Demos).filter((k) =>
    batch16Demos[k]!.title.endsWith('matrix'),
  ),
)('%s matrix is conformant', async (id) => {
  expect(await run(id, 'Run matrix')).toContain('0 fail');
});
