/** The form model: values by path, dirty and touched, lists, resets and subscriptions. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { createMounted, getField, setTyped, updateSettled } from './war-form-test-kit.js';
import { WarForm, type WarFormModelState } from './war-form.js';

const FIELDS = `<form>
  <input name="name" /><input name="email" />
  <input type="checkbox" name="news" />
  <input name="address.city" /><input name="address.zip" />
</form>`;

const initialValues = { name: 'Ada', email: 'ada@example.com', news: true };

const blur = (selector: string) =>
  getField(selector).dispatchEvent(new FocusEvent('focusout', { bubbles: true }));

afterEach(() => {
  setDevMode(false);
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('initial and current values', () => {
  it('shows frozen initial values and keeps its own copy', async () => {
    const declared = Object.freeze({ name: 'Ada', unknown: 1, email: null });
    const form = await createMounted({ initialValues: declared }, FIELDS);
    expect(getField('[name="name"]').value).toBe('Ada');
    expect(getField('[name="email"]').value).toBe('');
    await form.setValue('name', 'Grace');
    expect(form.getInitialValues()).toMatchObject({ name: 'Ada', unknown: 1, news: false });
    expect(WarForm.create({ initialValues: declared }).initialValues).not.toBe(declared);
  });

  it('writes at once, notifies once and not for the same value', async () => {
    const onValuesChange = vi.fn();
    const form = await createMounted({ initialValues, onValuesChange }, FIELDS);
    void form.setValue('address.city', 'Cali', { markTouched: true });
    expect(getField('[name="address.city"]').value).toBe('Cali');
    expect(form.getValue('address.city')).toBe('Cali');
    expect(form.getValue('nothing.here')).toBeUndefined();
    expect(form.isFieldTouched('address')).toBe(true);
    void form.setValue('address.city', 'Cali');
    expect(onValuesChange).toHaveBeenCalledTimes(1);
  });

  it('can write silently and without marking dirty', async () => {
    const onValuesChange = vi.fn();
    const form = await createMounted({ initialValues, onValuesChange }, FIELDS);
    await form.setValue('name', 'Grace', { markDirty: false, silent: true });
    expect(form.isDirty).toBe(false);
    expect(onValuesChange).not.toHaveBeenCalled();
  });
});

describe('dirty, touched and pristine', () => {
  it('tracks dirty fields in the shape of the values', async () => {
    const form = await createMounted({ initialValues }, FIELDS);
    await setTyped('[name="address.city"]', 'Cali');
    expect(form.dirtyFields).toEqual({ address: { city: true } });
    expect(form.isFieldDirty('address.city')).toBe(true);
    expect([form.isDirty, form.isPristine]).toEqual([true, false]);
    await setTyped('[name="address.city"]', '');
    expect([form.isDirty, form.isFieldDirty('address.city')]).toEqual([false, false]);
  });

  it('marks touched on blur, or on change when asked', async () => {
    const onBlur = vi.fn();
    const form = await createMounted({ initialValues, onBlur }, FIELDS);
    getField('[name="name"]').focus();
    await updateSettled();
    expect(form.isTouched).toBe(false);
    getField('[name="name"]').blur();
    blur('[name="name"]');
    await updateSettled();
    expect(form.touchedFields).toEqual({ name: true });
    expect([form.isTouched, form.isPristine, form.isUntouched]).toEqual([true, true, false]);
    expect(onBlur).toHaveBeenCalledWith('name');
    await form.setTouched('name', false);
    expect(form.isTouched).toBe(false);
    form.touchOn = 'change';
    await setTyped('[name="email"]', 'a@b.co');
    expect(form.isFieldTouched('email')).toBe(true);
  });

  it('does not touch a field when only the window loses focus', async () => {
    const form = await createMounted({ initialValues }, FIELDS);
    getField('[name="name"]').focus();
    blur('[name="name"]');
    await updateSettled();
    expect(form.isTouched).toBe(false);
  });

  it('gives read-only flags', async () => {
    setDevMode(true);
    const form = await createMounted({ initialValues }, FIELDS);
    const state = form.formState;
    expect(() => ((state as { isDirty: boolean }).isDirty = true)).toThrow();
    expect(() => ((form as { isPristine: boolean }).isPristine = false)).toThrow();
  });
});

describe('nested paths', () => {
  it('reads escaped keys, rejects unsafe ones and can refuse missing parents', async () => {
    const form = await createMounted({}, FIELDS);
    await form.setValue('file\\.name', 'a');
    expect(form.formState.values['file.name']).toBe('a');
    expect(form.getValue('file\\.name')).toBe('a');
    await form.setValue('__proto__.polluted', true);
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    form.missingPaths = 'warn';
    await form.setValue('meta.tags.primary', 'x');
    expect(form.getValue('meta')).toBeUndefined();
    expect(warn).toHaveBeenCalled();
    form.missingPaths = 'create';
    await form.setValue('meta.tags.primary', 'x');
    expect(form.getValue('meta.tags.primary')).toBe('x');
  });
});

/** A page that draws one input per item and reuses it by key. */
function createList(form: WarForm) {
  const list = form.fieldArray('items');
  const host = form.querySelector('form')!;
  const inputs = new Map<string, HTMLInputElement>();
  const draw = () => {
    const next = list.items.map((item) => {
      const input = inputs.get(item.key) ?? document.createElement('input');
      inputs.set(item.key, input);
      input.name = `${item.path}.title`;
      input.setAttribute('name', input.name);
      return input;
    });
    host.replaceChildren(...next);
  };
  form.subscribe(draw);
  draw();
  const titles = () => list.items.map((item) => (item.value as { title: string }).title);
  return { list, titles, inputs: () => [...host.querySelectorAll('input')] };
}

describe('list fields', () => {
  const items = [{ title: 'a' }, { title: 'b' }, { title: 'c' }];

  it('keeps keys and state with the items as they move', async () => {
    const onValuesChange = vi.fn();
    const form = await createMounted({ initialValues: { items }, onValuesChange }, '<form></form>');
    const page = createList(form);
    await updateSettled();
    const keys = page.list.items.map((item) => item.key);
    await form.setValue('items[0].title', 'A');
    await form.setTouched('items[0].title');
    onValuesChange.mockClear();
    await page.list.move(0, 2);
    await updateSettled();
    expect(onValuesChange).toHaveBeenCalledTimes(1);
    expect(page.titles()).toEqual(['b', 'c', 'A']);
    expect(page.list.items.map((item) => item.key)).toEqual([keys[1], keys[2], keys[0]]);
    expect(page.inputs().map((input) => input.value)).toEqual(['b', 'c', 'A']);
    expect(form.isFieldDirty('items[2].title')).toBe(true);
    expect(form.isFieldDirty('items[0].title')).toBe(false);
    expect(form.isFieldTouched('items[2]')).toBe(true);
  });

  it('adds, removes and swaps, and drops the state of removed items', async () => {
    const form = await createMounted({ initialValues: { items } }, '<form></form>');
    const page = createList(form);
    await updateSettled();
    await form.setTouched('items[1].title');
    await page.list.remove(1);
    await updateSettled();
    expect(page.titles()).toEqual(['a', 'c']);
    expect(form.isTouched).toBe(false);
    await page.list.append({ title: 'd' });
    await page.list.prepend({ title: 'z' });
    await page.list.insert(2, { title: 'm' });
    await page.list.swap(0, 4);
    await updateSettled();
    expect(page.titles()).toEqual(['d', 'a', 'm', 'c', 'z']);
    expect(page.inputs().map((input) => input.value)).toEqual(['d', 'a', 'm', 'c', 'z']);
    expect(form.getInitialValues()).toEqual({ items });
  });

  it('ignores positions outside the list and can empty it', async () => {
    const onValuesChange = vi.fn();
    const form = await createMounted({ onValuesChange }, '<form></form>');
    const page = createList(form);
    await updateSettled();
    await page.list.move(0, 3);
    await page.list.remove(0);
    expect(onValuesChange).not.toHaveBeenCalled();
    await page.list.append({ title: 'only' });
    await page.list.remove(0);
    await updateSettled();
    expect(await form.getValues()).toEqual({ items: [] });
  });

  it('gets its initial length and new keys on reset', async () => {
    const form = await createMounted({ initialValues: { items } }, '<form></form>');
    const page = createList(form);
    await updateSettled();
    const keys = page.list.items.map((item) => item.key);
    await page.list.append({ title: 'd' });
    await form.reset();
    await updateSettled();
    expect(page.titles()).toEqual(['a', 'b', 'c']);
    expect(page.list.items.some((item) => keys.includes(item.key))).toBe(false);
    expect((await form.getValues())['items']).toHaveLength(3);
  });
});

describe('reset', () => {
  it('restores everything, calls onReset once and does nothing on a clean form', async () => {
    const onReset = vi.fn();
    const form = await createMounted({ initialValues, onReset }, FIELDS);
    await form.reset();
    expect(onReset).not.toHaveBeenCalled();
    await setTyped('[name="name"]', 'Grace');
    await form.submit();
    await form.reset();
    expect(await form.getValues()).toMatchObject(initialValues);
    expect([form.isDirty, form.isTouched, form.formState.submitCount]).toEqual([false, false, 0]);
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});

describe('subscribe', () => {
  it('gives the next and previous state until stopped', async () => {
    const form = await createMounted({ initialValues }, FIELDS);
    const listener = vi.fn<(next: WarFormModelState, previous: WarFormModelState) => void>();
    const stop = form.subscribe(listener);
    await form.setValue('name', 'Grace');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0]![0].values['name']).toBe('Grace');
    expect(listener.mock.calls[0]![1].values['name']).toBe('Ada');
    stop();
    stop();
    await form.setValue('name', 'Alan');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('isolates a listener that throws and waits a cycle for a new one', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const form = await createMounted({}, FIELDS);
    const late = vi.fn();
    const after = vi.fn();
    const stop = form.subscribe(() => {
      stop();
      form.subscribe(late);
      throw new Error('page');
    });
    form.subscribe(after);
    await form.setValue('name', 'x');
    expect(after).toHaveBeenCalledTimes(1);
    expect(late).not.toHaveBeenCalled();
  });
});

describe('batches, partial resets and snapshots', () => {
  it('tells a nested batch once and undoes a batch that throws', async () => {
    const form = await createMounted({ initialValues }, FIELDS);
    const listener = vi.fn();
    const changed = vi.fn();
    form.subscribe(listener);
    form.addEventListener('war-form-state-change', changed);
    await form.batch(() => {
      void form.setValue('name', 'Grace');
      void form.batch(() => void form.setValue('email', 'g@example.com'));
      expect(listener).not.toHaveBeenCalled();
      expect(changed).not.toHaveBeenCalled();
    });
    expect(listener).toHaveBeenCalledTimes(1);
    await form.batch(() => undefined);
    const failed = form.batch(() => {
      void form.setValue('name', 'Alan');
      throw new Error('stop');
    });
    await expect(failed).rejects.toThrow('stop');
    expect(form.getValue('name')).toBe('Grace');
    expect(getField('[name="name"]').value).toBe('Grace');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('keeps touched marks and messages of a partial reset when asked', async () => {
    const form = await createMounted({ initialValues }, FIELDS);
    await form.setValue('address.city', 'Cali', true);
    await form.setValue('name', 'Grace', true);
    await form.setErrors({ 'address.city': 'No' });
    await form.resetField('address', { keepTouched: true, keepError: true });
    expect(form.getValue('address.city')).toBe('');
    expect(form.getValue('name')).toBe('Grace');
    expect(form.isFieldTouched('address.city')).toBe(true);
    expect(Object.keys(await form.getErrors())).toEqual(['address.city']);
    await form.resetField('address');
    expect([form.isFieldTouched('address'), form.isFieldTouched('name')]).toEqual([false, true]);
    expect(await form.getErrors()).toEqual({});
  });

  it('restores its own snapshot once, and not one of another form', async () => {
    const onRestore = vi.fn();
    const form = await createMounted({ initialValues, onRestore }, FIELDS);
    const token = form.snapshot()!;
    expect(form.restore(token)).toBe(true);
    expect(onRestore).not.toHaveBeenCalled();
    await form.setValue('name', 'Grace', true);
    expect(form.restore(token)).toBe(true);
    expect([form.getValue('name'), form.isDirty, form.isTouched]).toEqual(['Ada', false, false]);
    expect(onRestore).toHaveBeenCalledTimes(1);
    const other = new WarForm();
    document.body.append(other);
    await other.getState();
    expect(other.restore(token)).toBe(false);
  });

  it('brings back the keys a snapshot had', async () => {
    const form = await createMounted({ initialValues: { items: ['a', 'b'] } }, '<form></form>');
    const list = form.fieldArray('items');
    const keys = list.items.map((item) => item.key);
    const token = form.snapshot()!;
    await list.swap(0, 1);
    form.restore(token);
    expect(list.items.map((item) => item.key)).toEqual(keys);
  });
});
