import { afterEach, expect, test } from 'vitest';
import { timeDemos14 } from './time-demos-14.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos14)[0]!));

test('every example mounts a picker in time mode', async () => {
  for (const id of Object.keys(timeDemos14)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    target.remove();
  }
});

test('F03 reports constraint errors', async () => {
  const x = await open('TIME-A11-F03');
  await x.button('Set 08:00');
  expect(x.el.getErrors().length).toBe(1);
  await x.button('Set 10:00');
  expect(x.el.getErrors().length).toBe(0);
  expect(x.el.required).toBe(true);
});

test('F04 reports the inherited disabled state', async () => {
  const x = await open('TIME-A11-F04');
  expect(x.el.effectiveDisabled).toBe(false);
  await x.button('Disable fieldset');
  expect(x.el.effectiveDisabled).toBe(true);
  expect(x.log()).toContain('effectiveDisabled = true');
  await x.button('Enable fieldset');
  expect(x.el.effectiveDisabled).toBe(false);
});

test('F06 implements the adapter contract', async () => {
  const x = await open('TIME-A11-F06');
  await x.button('writeValue(14:00)');
  expect(String(x.el.getValue())).toMatch(/^14:00/);
  expect(x.log()).not.toContain('onChange');
  await x.button('User picks 09:15');
  expect(x.log()).toContain('onChange');
  await x.button('setDisabledState(true)');
  expect(x.el.disabled).toBe(true);
  await x.button('setDisabledState(false)');
  expect(x.el.disabled).toBe(false);
});

test('F07 maps errors to library keys', async () => {
  const x = await open('TIME-A11-F07');
  await x.button('Set 08:00');
  expect(x.el.getErrorMessages().length).toBe(1);
  expect(x.el.getErrorMessages()[0]).toMatch(/^form\.time\./);
});

test('F08 tracks dirty, touched and pristine', async () => {
  const x = await open('TIME-A11-F08');
  expect(x.el.pristine).toBe(true);
  await x.button('User picks 09:15');
  expect(x.el.dirty).toBe(true);
  expect(x.el.pristine).toBe(false);
  expect(x.log()).toContain('dirty-change');
  await x.button('markPristine()');
  expect(x.el.pristine).toBe(true);
  expect(x.el.hasAttribute('data-dirty')).toBe(false);
  x.el.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
  await x.button('markUntouched()');
  expect(x.el.touched).toBe(false);
});

test('F20 shows pending, async and server errors', async () => {
  const x = await open('TIME-A11-F20');
  await x.button('Set 12:00');
  await x.button('Report pending');
  await new Promise((r) => setTimeout(r, 60));
  await x.el.updateComplete;
  expect(x.el.getErrors().some((e) => e.message === 'Lunch is booked.') || x.log().includes('validation-pending')).toBe(true);
  await x.button('Server error');
  expect(x.el.getErrors().some((e) => e.key === 'server')).toBe(true);
  await x.button('Set 10:00');
  expect(x.el.getErrors().some((e) => e.key === 'server')).toBe(false);
});
