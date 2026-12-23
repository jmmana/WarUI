import { afterEach, expect, it, vi } from 'vitest';
import { devtools } from './form-devtools.js';
import { createFormStore } from './form-store.js';
import { createMounted, setTyped, updateSettled } from './war-form-test-kit.js';

afterEach(() => {
  document.body.innerHTML = '';
});

it('FORM-A01-F01 shows native fields their value as the form connects', () => {
  const holder = document.createElement('div');
  holder.innerHTML =
    '<form><input name="user.name" /><input type="checkbox" name="news" /></form>';
  const element = document.createElement('war-form');
  element.initialValues = { user: { name: 'Ada' }, news: true };
  element.append(holder.firstElementChild!);
  document.body.append(element);
  const [name, news] = element.querySelectorAll('input');
  expect([name!.value, news!.checked]).toEqual(['Ada', true]);
});

it('FORM-A01-F27 runs a store without elements and binds it to forms', async () => {
  const store = createFormStore({
    initialValues: { a: '1', rows: [{ t: 'x' }] },
  });
  const seen = vi.fn();
  store.subscribe(seen);
  await store.setValue('a', '2');
  expect(await store.getValues()).toMatchObject({ a: '2' });
  expect(store.isDirty).toBe(true);
  await store.fieldArray('rows').append({ t: 'y' });
  expect(seen).toHaveBeenCalledTimes(2);
  const first = await createMounted({}, '<form><input name="a" /></form>');
  const second = document.createElement('war-form');
  second.innerHTML = '<input name="a" />';
  document.body.append(second);
  await second.getState();
  const unbind = store.bind(first);
  store.bind(second);
  await updateSettled();
  expect(first.querySelector('input')!.value).toBe('2');
  await setTyped('war-form input', '3');
  await updateSettled();
  expect(store.getValue('a')).toBe('3');
  expect(second.querySelector('input')!.value).toBe('3');
  unbind();
  await store.reset();
  await updateSettled();
  expect(first.querySelector('input')!.value).toBe('3');
  expect(second.querySelector('input')!.value).toBe('1');
  store.destroy();
  await expect(store.getValues()).rejects.toThrow('destroyed');
});

it('FORM-A01-F18 counts only the field that changed', async () => {
  const element = await createMounted(
    {},
    '<form><input name="a" /><input name="b" /></form>',
  );
  const inspector = devtools.renderInspector(element);
  await setTyped('[name=a]', '1');
  expect(inspector.counts).toEqual({ a: 1, b: 0 });
  inspector.stop();
  const whole = devtools.renderInspector(element, { isolated: false });
  await setTyped('[name=a]', '12');
  expect(whole.counts).toEqual({ a: 1, b: 1 });
  whole.reset();
  expect(element.querySelector('[data-render-count]')!.textContent).toBe(
    'renders: 0',
  );
  whole.stop();
});
