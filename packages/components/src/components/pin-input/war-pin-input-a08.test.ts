import { afterEach, expect, expectTypeOf, test, vi } from 'vitest';
import {
  bindPinInput,
  createPinInput,
  loadPinInput,
  mountPinInput,
  pinInputAdapters,
  registerPinInputAs,
  renderPinInputToString,
  type WarPinInputEventMap,
} from './pin-input-integration.js';
import { enterPinInputCode, pastePinInputCode } from './pin-input-testing.js';
import { WarPinInput } from './war-pin-input.js';

async function make(): Promise<WarPinInput> {
  const el = createPinInput(document);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

test('PINI-A08-F01 plain JavaScript', async () => {
  const el = await make();
  el.setAttribute('length', '4');
  await el.updateComplete;
  expect(el.length).toBe(4);
});

test('PINI-A08-F02 React binding, strict mode safe', async () => {
  const el = await make();
  const onChange = vi.fn();
  bindPinInput(el, { onChange }).destroy();
  bindPinInput(el, { onChange });
  await enterPinInputCode(el, '1');
  expect(onChange).toHaveBeenCalledTimes(1);
});

test('PINI-A08-F03 Angular value in and out', async () => {
  const el = await make();
  const onChange = vi.fn();
  const control = bindPinInput(el, { value: '12', onChange });
  await el.updateComplete;
  expect(el.value).toBe('12');
  await enterPinInputCode(el, '3');
  expect(onChange).toHaveBeenCalledExactlyOnceWith('123');
  control.destroy();
});

test('PINI-A08-F04 Vue v-model has no loop', async () => {
  const el = await make();
  let calls = 0;
  const control = bindPinInput(el, {
    onChange: (value) => {
      calls += 1;
      control.setValue(value);
    },
  });
  await enterPinInputCode(el, '7');
  expect(calls).toBe(1);
  expect(el.value).toBe('7');
});

test('PINI-A08-F05 Blazor wrapper properties', async () => {
  const el = createPinInput(document, { value: '42', length: 2 });
  document.body.append(el);
  await el.updateComplete;
  expect([el.value, el.complete]).toEqual(['42', true]);
});

test('PINI-A08-F06 form libraries get dirty, touched and reset', async () => {
  const el = await make();
  const control = bindPinInput(el);
  await enterPinInputCode(el, '9');
  el.dispatchEvent(new FocusEvent('focusout'));
  expect([control.dirty, control.touched]).toEqual([true, true]);
  control.reset();
  expect([control.dirty, el.value]).toEqual([false, '']);
});

test('PINI-A08-F07 server markup works without scripts', async () => {
  const html = renderPinInputToString({ label: '<x>', length: 4 });
  expect(html).toContain('maxlength="4"');
  expect(html).not.toContain('<x>');
});

test('PINI-A08-F08 typed events', async () => {
  expectTypeOf<WarPinInputEventMap['war-change']['detail']>().toEqualTypeOf<{
    value: string;
  }>();
});

test('PINI-A08-F09 adapters convert both ways', async () => {
  const { characters, dashed } = pinInputAdapters;
  expect(characters.fromModel(characters.toModel('12'))).toBe('12');
  expect(dashed.toModel('ABCDEFGH')).toBe('ABCD-EFGH');
  expect(dashed.fromModel('ABCD-EFGH')).toBe('ABCDEFGH');
});

test('PINI-A08-F10 micro-frontend tag and cleanup', async () => {
  registerPinInputAs('team-pin');
  expect(
    customElements.get('war-team-pin') ?? customElements.get('team-pin'),
  ).toBeDefined();
  const { destroy } = mountPinInput(document.body);
  destroy();
  expect(document.body.children).toHaveLength(0);
});

test('PINI-A08-F11 lazy loading', async () => {
  expect(await loadPinInput()).toBe(WarPinInput);
});

test('PINI-A08-F12 testing utilities', async () => {
  const el = await make();
  await pastePinInputCode(el, '123456');
  expect(el.complete).toBe(true);
});
