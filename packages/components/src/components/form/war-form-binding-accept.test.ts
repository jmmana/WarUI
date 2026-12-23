/** The acceptance lines of FORM-A02 that no other test states (issue #299). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { createFieldAdapter } from './field-adapter.js';
import { createFieldBinding } from './field-controller.js';
import {
  createMounted,
  createSubmitSpy,
  emitSubmit,
  getField,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

afterEach(() => {
  setDevMode(false);
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const input = (name: string) => getField(`[name="${name}"]`);
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('form binding acceptance', () => {
  it('F01 does not draw the form again for a keystroke', async () => {
    const form = await createMounted({}, '<form><input name="a"></form>');
    const draw = vi.spyOn(form as unknown as { update: () => void }, 'update');
    await setTyped('[name="a"]', 'x');
    await setTyped('[name="a"]', 'xy');
    expect(draw).not.toHaveBeenCalled();
  });

  it('F02 keeps value and dirty state when the mode changes', async () => {
    const form = await createMounted(
      { defaultFieldMode: 'controlled' },
      '<form><input name="a"></form>',
    );
    await setTyped('[name="a"]', 'x');
    form.fields = { a: { mode: 'uncontrolled' } };
    await form.updateComplete;
    await updateSettled();
    expect([form.getValue('a'), form.isFieldDirty('a')]).toEqual(['x', true]);
    expect(input('a').value).toBe('x');
    expect(form.getFieldRegistry()[0]!.mode).toBe('uncontrolled');
  });

  it('F08 reports both coercions on one field', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await createMounted(
      { fields: { a: { valueAsNumber: true, valueAsDate: true } } },
      '<form><input name="a"></form>',
    );
    await setTyped('[name="a"]', '1');
    expect(warn.mock.calls.join()).toContain('both valueAsNumber');
  });

  it('F12 mounts once with the value and reads at submit', async () => {
    const form = await createMounted(
      { initialValues: { w: 'start' } },
      '<form><div></div></form>',
    );
    let shown = '';
    const mount = vi.fn((_: HTMLElement, value: unknown) => {
      shown = value as string;
    });
    const container = document.querySelector('div')!;
    createFieldAdapter({
      form,
      path: 'w',
      container,
      mode: 'uncontrolled',
      adapter: {
        mount,
        read: () => shown,
        write: (value) => (shown = value as string),
        subscribe: () => () => {},
        destroy: () => {},
      },
    });
    await updateSettled();
    expect(mount).toHaveBeenCalledTimes(1);
    expect(mount).toHaveBeenCalledWith(container, 'start');
    shown = 'typed in the widget';
    const sent = createSubmitSpy(form);
    await emitSubmit();
    expect(sent.mock.calls[0]![0].values['w']).toBe('typed in the widget');
  });

  it('F13 stops telling a subscriber that left', async () => {
    const form = await createMounted({}, '<form><input name="a"></form>');
    const listener = vi.fn();
    const stop = form.subscribeField('a', listener, { slices: ['value'] });
    expect(stop).toBeTypeOf('function');
    stop();
    await form.setValue('a', 'x');
    expect(listener).not.toHaveBeenCalled();
  });

  it('F15 keeps only the value, and no rule, of a field that left', async () => {
    const form = await createMounted(
      {
        unmountPolicy: 'keep-value',
        fields: { a: { rules: { minLength: 3 } } },
      },
      '<form><input name="a"><input name="b"></form>',
    );
    await setTyped('[name="a"]', 'x');
    expect(await form.checkValidity()).toBe(false);
    input('a').remove();
    await updateSettled();
    expect(form.getValue('a')).toBe('x');
    expect(form.getErrors()).toEqual({});
    expect(await form.checkValidity()).toBe(true);
  });

  it('F17 resetField replaces the stored default', async () => {
    const form = await createMounted({}, '<form><input name="a"></form>');
    await form.resetField('a', { defaultValue: 'new' });
    expect([form.getValue('a'), form.getDefaultValue('a')]).toEqual([
      'new',
      'new',
    ]);
    expect(form.isDirty).toBe(false);
  });

  it('F18 warns when there is nothing to focus, and selects only text', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const form = await createMounted(
      {},
      '<form><input name="a" value="abc"><input type="range" name="r"></form>',
    );
    const before = document.activeElement;
    await form.setFocus('nothing');
    expect(warn.mock.calls.join()).toContain('nothing to focus');
    expect(document.activeElement).toBe(before);
    await form.setFocus('a', { select: true });
    expect(input('a').selectionEnd).toBe(3);
    const select = vi.spyOn(input('r') as HTMLInputElement, 'select');
    await form.setFocus('r', { select: true });
    expect(select).not.toHaveBeenCalled();
  });

  it('F19 keeps the value while disabled and read-only stays clean', async () => {
    const form = await createMounted(
      { initialValues: { a: '1', b: '2' }, fields: { b: { readOnly: true } } },
      '<form><input name="a"><input name="b"></form>',
    );
    form.fields = { a: { disabled: true }, b: { readOnly: true } };
    await form.updateComplete;
    await updateSettled();
    expect(input('a').disabled).toBe(true);
    expect(form.getValue('a')).toBe('1');
    form.fields = { b: { readOnly: true } };
    await form.updateComplete;
    await updateSettled();
    expect(form.getValue('a')).toBe('1');
    expect(input('b').readOnly).toBe(true);
    expect(form.isFieldDirty('b')).toBe(false);
  });

  it('F20 renames value, touched and error in one step', async () => {
    const form = await createMounted({}, '<form><input name="a"></form>');
    await setTyped('[name="a"]', 'x');
    await form.setTouched('a');
    await form.setErrors({ a: 'taken' });
    const seen: unknown[] = [];
    form.subscribe((state) => seen.push(state.values));
    await form.renameField('a', 'z');
    await updateSettled();
    expect(form.getFieldState('z')).toMatchObject({
      value: 'x',
      dirty: true,
      touched: true,
      error: 'taken',
    });
    expect(form.getFieldState('a').value).toBeUndefined();
    expect(seen.every((values) => 'z' in (values as object))).toBe(true);
  });

  it('F21 keeps keys, shifts rows and keeps the focus on a move', async () => {
    const rows = ['0', '1', '2'].map((i) => `<input name="t[${i}]">`).join('');
    const form = await createMounted(
      { initialValues: { t: ['a', 'b', 'c'] } },
      `<form>${rows}</form>`,
    );
    const list = form.fieldArray('t');
    const keys = list.items.map((item) => item.key);
    expect(new Set(keys).size).toBe(3);
    await form.setTouched('t[2]');
    await list.remove(1);
    await updateSettled();
    expect(form.fieldArray('t').items.map((item) => item.key)).toEqual([
      keys[0],
      keys[2],
    ]);
    expect(form.getFieldState('t[1]')).toMatchObject({
      value: 'c',
      touched: true,
    });
  });

  it('F22 keeps the empty default on a rejection, and loads once', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const form = await createMounted(
      {},
      '<form><input name="a"><input name="b"></form>',
    );
    const bad = () => Promise.reject(new Error('offline'));
    const good = vi.fn(() => Promise.resolve('COP'));
    form.register('a', { defaultValue: bad });
    form.register('b', { defaultValue: good });
    await wait(20);
    expect(form.getValue('a')).toBe('');
    expect(warn.mock.calls.join()).toContain('default of "a" failed');
    await setTyped('[name="b"]', 'USD');
    await form.reset();
    expect(form.getValue('b')).toBe('COP');
    expect(good).toHaveBeenCalledTimes(1);
  });

  it('F25 gives snapshots that cannot be written', async () => {
    const form = await createMounted({}, '<form><input name="a"></form>');
    const [entry] = form.getFieldRegistry();
    expect(Object.isFrozen(entry)).toBe(true);
    expect(Object.isFrozen(entry!.elements)).toBe(true);
    expect(form.isDirty).toBe(false);
  });

  it('F11 takes a value or an event, and is always controlled', async () => {
    const form = await createMounted(
      { fields: { r: { mode: 'uncontrolled' } } },
      '<form></form>',
    );
    const binding = createFieldBinding(form, 'r', () => {});
    await updateSettled();
    binding.get().field.onChange(4);
    await updateSettled();
    expect(binding.get().field.value).toBe(4);
    binding.get().field.onChange({ target: { value: 5 } });
    await updateSettled();
    expect([form.getValue('r'), binding.get().field.value]).toEqual([5, 5]);
    binding.destroy();
  });
});
