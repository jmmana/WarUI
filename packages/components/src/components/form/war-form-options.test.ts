import { afterEach, expect, it, vi } from 'vitest';
import {
  createMounted,
  getField,
  getLines,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';
import { registerFormSerializer } from './form-serializers.js';
import type { WarForm } from './war-form.js';

afterEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
});

const COMPANY = `<form><input name="kind" /><div id="slot"><input name="company" /></div></form>`;

async function emitRemount(element: WarForm, isShown: boolean) {
  const slot = element.querySelector('#slot')!;
  slot.innerHTML = isShown ? '<input name="company" />' : '';
  await updateSettled();
}

it('FORM-A01-F23 keeps or removes the value of a field that leaves', async () => {
  const element = await createMounted({}, COMPANY);
  await setTyped('[name=company]', 'Acme');
  await emitRemount(element, false);
  expect((await element.getValues())['company']).toBe('Acme');
  await emitRemount(element, true);
  expect(getField('[name=company]').value).toBe('Acme');

  element.keepValuesOnUnmount = false;
  await element.setTouched('company');
  await emitRemount(element, false);
  expect(await element.getValues()).not.toHaveProperty('company');
  expect(element.isDirty).toBe(false);
  expect(element.isFieldTouched('company')).toBe(false);
  await emitRemount(element, true);
  expect(getField('[name=company]').value).toBe('');

  element.fields = { company: { keepValueOnUnmount: true } };
  await setTyped('[name=company]', 'Kept');
  await emitRemount(element, false);
  expect((await element.getValues())['company']).toBe('Kept');
  await element.unregister('company');
  expect(await element.getValues()).not.toHaveProperty('company');
});

it('FORM-A01-F20 compares with the comparators of the fields', async () => {
  const element = await createMounted(
    {
      initialValues: { notes: 'hi', amount: '10' },
      fields: { notes: { isEqual: 'trimmed' }, amount: { isEqual: 'numeric' } },
    },
    '<form><input name="notes" /><input name="amount" /></form>',
  );
  await setTyped('[name=notes]', 'hi ');
  await setTyped('[name=amount]', '10.0');
  expect(element.isDirty).toBe(false);
  expect(element.getDirtyValues()).toEqual({});
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  element.fields = undefined;
  element.isEqual = () => {
    throw new Error('no');
  };
  expect(element.isFieldDirty('notes')).toBe(true);
  warn.mockRestore();
});

it('FORM-A01-F21 holds parsed values and shows formatted text', async () => {
  const element = await createMounted(
    {
      initialValues: { price: 1234.5 },
      fields: {
        price: {
          parse: (text) => Number(String(text).replaceAll(',', '')),
          format: (value) => Number(value).toLocaleString('en-US'),
        },
      },
    },
    '<form><input name="price" /><input name="other" /></form>',
  );
  const input = getField('[name=price]');
  expect(input.value).toBe('1,234.5');
  expect(element.isDirty).toBe(false);
  input.focus();
  await setTyped('[name=price]', '2000');
  expect(input.value).toBe('2000');
  expect((await element.getValues())['price']).toBe(2000);
  getField('[name=other]').focus();
  await updateSettled();
  expect(input.value).toBe('2,000');
  expect(element.getDisplayValue('price')).toBe('2,000');
  await setTyped('[name=price]', 'abc');
  expect(input.value).toBe('abc');
  expect((await element.getValues())['price']).toBe(2000);
  expect(await element.checkValidity()).toBe(false);
  await updateSettled();
  expect(getLines().join()).toContain('cannot be read');
  await setTyped('[name=price]', '3');
  expect(await element.checkValidity()).toBe(true);
});

it('FORM-A01-F22 tells moved items from modified ones', async () => {
  const tasks = ['a', 'b', 'c'].map((id) => ({ id, title: id }));
  const element = await createMounted(
    { initialValues: { tasks } },
    '<form></form>',
  );
  const list = element.fieldArray('tasks', { idKey: 'id' });
  await list.move(2, 0);
  const moved = element.getArrayChanges('tasks');
  expect(moved.moved).toEqual([{ from: 2, to: 0, value: tasks[2] }]);
  expect(moved.modified).toEqual([]);
  expect(element.isDirty).toBe(true);
  await element.setValue('tasks[1].title', 'edited');
  await list.remove(2);
  await list.append({ id: 'd', title: 'd' });
  const changes = element.getArrayChanges('tasks');
  expect(changes.added.map((item) => item.index)).toEqual([2]);
  expect(changes.removed.map((item) => item.index)).toEqual([1]);
  expect(changes.modified.map((item) => item.index)).toEqual([1]);
  element.arrayDirtyMode = 'index';
  expect(element.getArrayChanges('tasks').modified.length).toBe(3);
});

it('FORM-A01-F14 undoes and redoes, grouping typing', async () => {
  const element = await createMounted(
    { history: { enabled: true, shortcuts: true, groupMs: 1000 } },
    '<form><input name="a" /><input name="b" /></form>',
  );
  await setTyped('[name=a]', '1');
  await setTyped('[name=a]', '12');
  await setTyped('[name=b]', 'x');
  expect(element.canUndo).toBe(true);
  await element.undo();
  expect(getField('[name=b]').value).toBe('');
  await element.undo();
  expect(getField('[name=a]').value).toBe('');
  expect(element.canUndo).toBe(false);
  await element.redo();
  expect(getField('[name=a]').value).toBe('12');
  getField('[name=a]').dispatchEvent(
    new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }),
  );
  expect(getField('[name=a]').value).toBe('');
  await element.batch(() => {
    void element.setValue('a', '5');
    void element.setValue('b', '6');
  });
  expect(element.canRedo).toBe(false);
  await element.undo();
  expect(await element.getValues()).toEqual({ a: '', b: '' });
});

it('FORM-A01-F24 loads initial values and reports a failure', async () => {
  let answer: (values: object) => void = () => undefined;
  let fail: (error: unknown) => void = () => undefined;
  const failed = vi.fn();
  const initialValues = () =>
    new Promise<Record<string, unknown>>((resolve, reject) => {
      answer = resolve as never;
      fail = reject;
    });
  const element = await createMounted(
    { initialValues, onInitialLoadError: failed },
    '<form><input name="name" /></form>',
  );
  const input = getField('[name=name]');
  expect(element.formState.isLoadingInitial).toBe(true);
  expect(input.disabled).toBe(true);
  expect(element.getAttribute('aria-busy')).toBe('true');
  answer({ name: 'Ada' });
  await updateSettled();
  expect(input.value).toBe('Ada');
  expect(input.disabled).toBe(false);
  expect(element.isDirty).toBe(false);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const stale = answer;
  void element.reloadInitialValues();
  void element.reloadInitialValues();
  await updateSettled();
  stale({ name: 'old' });
  fail(new Error('down'));
  await updateSettled();
  expect(failed).toHaveBeenCalledOnce();
  expect(element.formState.hasInitialError).toBe(true);
  const retry = element.shadowRoot!.querySelector<HTMLElement>(
    '[role=alert] button',
  )!;
  expect(element.shadowRoot!.activeElement).toBe(retry);
  retry.click();
  answer({ name: 'Grace' });
  await updateSettled();
  expect(input.value).toBe('Grace');
  warn.mockRestore();
});

it('FORM-A01-F25 exports and imports with types', async () => {
  class Money {
    constructor(readonly cents: number) {}
  }
  registerFormSerializer('Money', {
    test: (value) => value instanceof Money,
    serialize: (value: Money) => value.cents,
    deserialize: (cents: number) => new Money(cents),
  });
  const initialValues = {
    when: new Date('2026-01-02T00:00:00Z'),
    big: 5n,
    rows: [{ a: 1 }],
    price: new Money(5),
    secret: '',
  };
  const element = await createMounted(
    { initialValues },
    '<form><input type="password" name="secret" /></form>',
  );
  await setTyped('[name=secret]', 'hunter2');
  await element.setValue('rows[0].a', 2);
  const json = JSON.stringify(await element.exportState({ flags: true }));
  expect(json).not.toContain('hunter2');
  await element.reset();
  await element.importState(json);
  const values = await element.getValues();
  expect(values['when']).toEqual(initialValues.when);
  expect(values['big']).toBe(5n);
  expect(values['price']).toBeInstanceOf(Money);
  expect(element.isFieldDirty('rows')).toBe(true);
  expect(element.isDirty).toBe(true);
  await expect(element.importState('{bad')).rejects.toThrow();
  await expect(element.importState({ version: 2, values: {} })).rejects.toThrow(
    'newer',
  );
  expect((await element.getValues())['rows']).toEqual([{ a: 2 }]);
});

it('FORM-A01-F26 stores a draft and brings it back', async () => {
  const persist = { storage: 'local' as const, key: 'draft', debounceMs: 0 };
  const markup =
    '<form><input name="a" /><input type="password" name="p" /></form>';
  await createMounted({}, markup);
  expect(localStorage.length).toBe(0);
  await createMounted({ persist }, markup);
  await setTyped('[name=a]', 'typed');
  await setTyped('[name=p]', 'secret');
  await updateSettled();
  expect(localStorage.getItem('draft')).toContain('typed');
  expect(localStorage.getItem('draft')).not.toContain('secret');
  const restored = vi.fn();
  const element = await createMounted(
    { persist, onDraftRestored: restored },
    markup,
  );
  await updateSettled();
  expect(getField('[name=a]').value).toBe('typed');
  expect(element.isDirty).toBe(true);
  expect(restored).toHaveBeenCalledOnce();
  const banner = element.shadowRoot!.querySelector('[role=status]')!;
  banner.querySelector<HTMLElement>('[part=discard]')!.click();
  await updateSettled();
  expect(getField('[name=a]').value).toBe('');
  expect(localStorage.length).toBe(0);
  await setTyped('[name=a]', 'again');
  await updateSettled();
  await createMounted({ persist: { ...persist, ttl: -1 } }, markup);
  await updateSettled();
  expect(getField('[name=a]').value).toBe('');
});
