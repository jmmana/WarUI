import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import { getField, createSubmitSpy, getLines, createMounted, emitSubmit, updateSettled, setTyped } from './war-form-test-kit.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('war-form values', () => {
  it('matches fields by name, with nested and list paths', async () => {
    const element = await createMounted();
    expect(await element.getValues()).toEqual({
      name: '',
      email: '',
      address: { city: '' },
      items: [{ price: null }],
      news: false,
      plan: null,
      tags: [],
      color: [],
    });
  });

  it('writes initial values into the fields and keeps its own copy', async () => {
    const initialValues = { name: 'Ada', address: { city: 'Cali' }, news: true, plan: 'pro', tags: ['b'] };
    const element = await createMounted({ initialValues });
    initialValues.name = 'changed';
    expect(getField('#name').value).toBe('Ada');
    expect(getField('[name="address.city"]').value).toBe('Cali');
    expect(getField('[name="news"]').checked).toBe(true);
    expect(getField('[value="pro"]').checked).toBe(true);
    expect(getField('[value="b"]').checked).toBe(true);
    expect((await element.getState()).isDirty).toBe(false);
  });

  it('tracks dirty and touched and says which path changed', async () => {
    const element = await createMounted();
    const changes: unknown[] = [];
    element.addEventListener('war-form-change', (event) => changes.push((event as CustomEvent<{ path: string }>).detail.path));
    await setTyped('#name', 'Ada');
    expect(element.hasAttribute('dirty')).toBe(true);
    getField('#name').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await setTyped('[name="items[0].price"]', '4');
    const state = await element.getState();
    expect(state.dirtyFields).toEqual(['name', 'items[0].price']);
    expect(state.touchedFields).toEqual(['name']);
    expect(changes).toEqual(['name', 'items[0].price']);
    await setTyped('#name', '');
    expect((await element.getState()).dirtyFields).toEqual(['items[0].price']);
  });

  it('sets values from code and resets to the start', async () => {
    const element = await createMounted({ initialValues: { name: 'Ada' } });
    await element.setValue('address.city', 'Pasto');
    await element.setValues({ items: [{ price: 9 }], color: ['two'] });
    expect(getField('[name="address.city"]').value).toBe('Pasto');
    expect(getField('[name="items[0].price"]').value).toBe('9');
    expect(getField<HTMLSelectElement>('select').options[1]!.selected).toBe(true);
    getField<HTMLButtonElement>('[type="reset"]').click();
    await updateSettled();
    expect(getField('[name="address.city"]').value).toBe('');
    expect((await element.getState()).isDirty).toBe(false);
    await element.reset({ name: 'Grace' });
    expect(getField('#name').value).toBe('Grace');
    element.initialValues = { name: 'Linus' };
    await updateSettled();
    await element.updateComplete;
    expect(getField('#name').value).toBe('Linus');
  });

  it('keeps what was typed when an equal initialValues object arrives again', async () => {
    const element = await createMounted({ initialValues: { name: 'Ada' } });
    await setTyped('#name', 'Grace');
    element.initialValues = { name: 'Ada' };
    await element.updateComplete;
    expect((await element.getValues())['name']).toBe('Grace');
  });

  it('ignores unsafe paths', async () => {
    const element = await createMounted({}, '<input name="__proto__.polluted" value="x" /><input name="a.constructor" /><input name="ok" />');
    await element.setValue('__proto__.polluted', 'x');
    await element.setValues(JSON.parse('{"__proto__":{"polluted":1}}') as Record<string, unknown>);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
    expect(await element.getValues()).toEqual({ ok: '' });
  });

  it('takes fields added later and keeps the values of removed ones', async () => {
    const element = await createMounted({ initialValues: { late: 'yes' } }, '<input name="a" />');
    const input = document.createElement('input');
    input.name = 'late';
    element.append(input);
    await updateSettled();
    expect(input.value).toBe('yes');
    input.remove();
    await updateSettled();
    expect((await element.getValues())['late']).toBe('yes');
  });

  it('works inside another shadow root and around it with an outer form', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<form><war-form><input name="a" required /></war-form></form>';
    const element = root.querySelector('war-form')!;
    await element.getState();
    const invalid = vi.fn();
    element.addEventListener('war-form-invalid', invalid);
    root.querySelector('form')!.requestSubmit();
    await updateSettled();
    expect(invalid).toHaveBeenCalledOnce();
    expect(root.querySelector('[data-war-error]')!.textContent).toBe('This field is required.');
  });
});

describe('war-form submit', () => {
  it('awaits the handler, stays busy and refuses a second submit', async () => {
    let finish!: () => void;
    const handler = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const element = await createMounted({ initialValues: { name: 'Ada' }, submitHandler: handler });
    const success = vi.fn();
    element.addEventListener('war-form-success', success);
    await emitSubmit();
    await emitSubmit();
    expect(handler).toHaveBeenCalledOnce();
    expect(element.hasAttribute('submitting')).toBe(true);
    expect(getField<HTMLElement>('[type="submit"]').getAttribute('aria-disabled')).toBe('true');
    expect(await element.submit()).toBe(false);
    finish();
    await updateSettled();
    expect(success).toHaveBeenCalledOnce();
    expect(element.hasAttribute('submitting')).toBe(false);
    expect(getField<HTMLElement>('[type="submit"]').hasAttribute('aria-disabled')).toBe(false);
  });

  it('shows the errors a handler returns or throws', async () => {
    const element = await createMounted({
      initialValues: { name: 'Ada' },
      submitHandler: () => ({ errors: { name: 'Taken' } }),
    });
    const failure = vi.fn();
    element.addEventListener('war-form-error', failure);
    expect(await element.submit()).toBe(false);
    expect(getLines()).toEqual(['Taken']);
    element.submitHandler = () => Promise.reject(new Error('500'));
    expect(await element.submit()).toBe(false);
    await element.updateComplete;
    expect(element.shadowRoot!.textContent).toContain('The form could not be sent.');
    expect(failure).toHaveBeenCalledTimes(2);
  });

  it('leaves a valid submit to the browser when nothing handles it', async () => {
    await createMounted({ initialValues: { name: 'Ada' } });
    const seen: boolean[] = [];
    getField<HTMLFormElement>('form').addEventListener('submit', (event) => {
      seen.push(event.defaultPrevented);
      event.preventDefault();
    });
    await emitSubmit();
    expect(seen).toEqual([false]);
  });

  it('holds a submit made before its code has loaded', async () => {
    document.body.innerHTML = `<war-form><form><input name="a" value="1" /></form></war-form>`;
    const element = document.querySelector('war-form')!;
    const submitted = createSubmitSpy(element);
    await emitSubmit();
    await element.getState();
    await updateSettled();
    expect(submitted).toHaveBeenCalledOnce();
  });

  it('gives the browser its validation back when it leaves', async () => {
    const element = await createMounted();
    const form = getField<HTMLFormElement>('form');
    expect(form.noValidate).toBe(true);
    element.remove();
    expect(form.noValidate).toBe(false);
  });
});

