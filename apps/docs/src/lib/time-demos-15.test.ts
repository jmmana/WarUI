import { afterEach, expect, test } from 'vitest';
import { timeDemos15 } from './time-demos-15.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos15)[0]!));

test('every example mounts a picker in time mode', async () => {
  for (const id of Object.keys(timeDemos15)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    target.remove();
  }
});

test('F09 respects editable rows', async () => {
  const x = await open('TIME-A11-F09');
  await x.button('Double-click row 0');
  expect(x.log()).toContain('beginCellEdit');
  await x.button('F2 on row 1 (not editable)');
  expect(x.log()).toContain('opened=false');
});

test('F10 vetoes and commits', async () => {
  const x = await open('TIME-A11-F10');
  await x.button('Edit and type 10:15');
  await x.button('commitEdit()');
  expect(x.note('Grid')).toContain('10:15..17:00');
  await x.button('Type 23:00 and commit');
  expect(x.log()).toContain('veto: Closed after 22:00.');
});

test('F11 moves between cells', async () => {
  const x = await open('TIME-A11-F11');
  await x.button('Edit 0900, Tab');
  expect(x.log()).toContain('cellNav');
  await x.button('Type 1700, Enter');
  expect(x.note('Grid')).toContain('current 1:end');
});

test('F12 applies the invalid commit policy', async () => {
  const x = await open('TIME-A11-F12');
  await x.button('Set end 08:00');
  expect(x.log()).toContain('cellError');
  await x.button('Policy allowAndFlag');
  await x.button('Set end 08:00');
  await x.button('getCellErrors()');
  expect(x.log()).toContain('End must be after start.');
});

test('F13 shows display and raw values', async () => {
  const x = await open('TIME-A11-F13');
  await x.button('Show 12-hour');
  expect(x.log()).toContain('12:30 AM, 1:00 AM, 12:30 PM');
});

test('F14 and F15 filter rows', async () => {
  const f14 = await open('TIME-A11-F14');
  await f14.button('Between 09:30 and 10:30');
  expect(f14.note('Grid')).toContain('(hidden) 09:00..17:00');
  await f14.button('Clear filter');
  expect(f14.note('Grid')).not.toContain('(hidden)');
  const f15 = await open('TIME-A11-F15');
  await f15.button('Filter >=10am');
  await f15.button('Filter 25:00');
  expect(f15.log()).toContain('filterParseError');
});

test('F16 copies values', async () => {
  const x = await open('TIME-A11-F16');
  await x.button('Copy as display');
  expect(x.log()).toContain('9:00 AM');
});

test('F17 and F18 paste', async () => {
  const f17 = await open('TIME-A11-F17');
  await f17.button('Paste 2:30 PM');
  expect(f17.note('Grid')).toContain('14:30..17:00');
  await f17.button('Paste banana');
  expect(f17.log()).toContain('pasteRejected');
  const f18 = await open('TIME-A11-F18');
  await f18.button('Paste atomic');
  expect(f18.note('Grid')).toContain('09:00..17:00');
  await f18.button('Paste partial');
  expect(f18.note('Grid')).toContain('08:00..12:00');
  await f18.button('undoLastPaste()');
  expect(f18.note('Grid')).toContain('09:00..17:00');
});

test('F21 undoes and redoes', async () => {
  const x = await open('TIME-A11-F21');
  await x.button('Edit to 12:00');
  expect(x.note('Grid')).toContain('12:00..17:00');
  await x.button('undo()');
  expect(x.note('Grid')).toContain('09:00..17:00');
  await x.button('redo()');
  expect(x.note('Grid')).toContain('12:00..17:00');
});
