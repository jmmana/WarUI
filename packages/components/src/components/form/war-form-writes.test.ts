/** Batches, partial resets and snapshots of the form model. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMounted, getField } from './war-form-test-kit.js';
import { WarForm } from './war-form.js';

const FIELDS = `<form>
  <input name="name" /><input name="email" />
  <input name="address.city" />
</form>`;

const initialValues = { name: 'Ada', email: 'ada@example.com' };

afterEach(() => {
  document.body.innerHTML = '';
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
    expect(Object.keys(form.getErrors())).toEqual(['address.city']);
    await form.resetField('address');
    expect([form.isFieldTouched('address'), form.isFieldTouched('name')]).toEqual([false, true]);
    expect(form.getErrors()).toEqual({});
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

  it('gives changed values whole or item by item', async () => {
    const form = await createMounted({ initialValues: { tags: ['a', 'b'] } }, '<form></form>');
    expect(form.getDirtyValues()).toEqual({});
    await form.setValue('tags', ['a', 'c']);
    expect(form.getDirtyValues()).toEqual({ tags: ['a', 'c'] });
    expect(form.getDirtyValues({ arrayPolicy: 'items' })).toEqual({ tags: [undefined, 'c'] });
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

it('FORM-A01-F02 reads what was written in the same turn', async () => {
  document.body.innerHTML = '<war-form><form><input name="city" /></form></war-form>';
  const form = document.querySelector('war-form')!;
  form.initialValues = { city: 'London' };
  expect(form.getValues()).toEqual({ city: 'London' });
  expect(form.getErrors()).toEqual({});
  await form.getState();
  void form.setValue('city', 'Cali');
  expect(form.querySelector('input')!.value).toBe('Cali');
  expect(form.getValues()).toEqual({ city: 'Cali' });
});
