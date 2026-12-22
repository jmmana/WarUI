import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import { field, listenSubmit, lines, mount, send, settle, type } from './war-form-test-kit.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('war-form values', () => {
  it('matches fields by name, with nested and list paths', async () => {
    const element = await mount();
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
    const element = await mount({ initialValues });
    initialValues.name = 'changed';
    expect(field('#name').value).toBe('Ada');
    expect(field('[name="address.city"]').value).toBe('Cali');
    expect(field('[name="news"]').checked).toBe(true);
    expect(field('[value="pro"]').checked).toBe(true);
    expect(field('[value="b"]').checked).toBe(true);
    expect((await element.getState()).isDirty).toBe(false);
  });

  it('tracks dirty and touched and says which path changed', async () => {
    const element = await mount();
    const changes: unknown[] = [];
    element.addEventListener('war-form-change', (event) => changes.push((event as CustomEvent<{ path: string }>).detail.path));
    await type('#name', 'Ada');
    expect(element.hasAttribute('dirty')).toBe(true);
    field('#name').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await type('[name="items[0].price"]', '4');
    const state = await element.getState();
    expect(state.dirtyFields).toEqual(['name', 'items[0].price']);
    expect(state.touchedFields).toEqual(['name']);
    expect(changes).toEqual(['name', 'items[0].price']);
    await type('#name', '');
    expect((await element.getState()).dirtyFields).toEqual(['items[0].price']);
  });

  it('sets values from code and resets to the start', async () => {
    const element = await mount({ initialValues: { name: 'Ada' } });
    await element.setValue('address.city', 'Pasto');
    await element.setValues({ items: [{ price: 9 }], color: ['blue'] });
    expect(field('[name="address.city"]').value).toBe('Pasto');
    expect(field('[name="items[0].price"]').value).toBe('9');
    expect(field<HTMLSelectElement>('select').options[1]!.selected).toBe(true);
    field<HTMLButtonElement>('[type="reset"]').click();
    await settle();
    expect(field('[name="address.city"]').value).toBe('');
    expect((await element.getState()).isDirty).toBe(false);
    await element.reset({ name: 'Grace' });
    expect(field('#name').value).toBe('Grace');
    element.initialValues = { name: 'Linus' };
    await settle();
    await element.updateComplete;
    expect(field('#name').value).toBe('Linus');
  });

  it('ignores unsafe paths', async () => {
    const element = await mount({}, '<input name="__proto__.polluted" value="x" /><input name="a.constructor" /><input name="ok" />');
    await element.setValue('__proto__.polluted', 'x');
    await element.setValues(JSON.parse('{"__proto__":{"polluted":1}}') as Record<string, unknown>);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
    expect(await element.getValues()).toEqual({ ok: '' });
  });

  it('takes fields added later and keeps the values of removed ones', async () => {
    const element = await mount({ initialValues: { late: 'yes' } }, '<input name="a" />');
    const input = document.createElement('input');
    input.name = 'late';
    element.append(input);
    await settle();
    expect(input.value).toBe('yes');
    input.remove();
    await settle();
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
    await settle();
    expect(invalid).toHaveBeenCalledOnce();
    expect(root.querySelector('[data-war-error]')!.textContent).toBe('This field is required.');
  });
});

describe('war-form submit', () => {
  it('awaits the handler, stays busy and refuses a second submit', async () => {
    let finish!: () => void;
    const handler = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const element = await mount({ initialValues: { name: 'Ada' }, submitHandler: handler });
    const success = vi.fn();
    element.addEventListener('war-form-success', success);
    await send();
    await send();
    expect(handler).toHaveBeenCalledOnce();
    expect(element.hasAttribute('submitting')).toBe(true);
    expect(field<HTMLElement>('[type="submit"]').getAttribute('aria-disabled')).toBe('true');
    expect(await element.submit()).toBe(false);
    finish();
    await settle();
    expect(success).toHaveBeenCalledOnce();
    expect(element.hasAttribute('submitting')).toBe(false);
    expect(field<HTMLElement>('[type="submit"]').hasAttribute('aria-disabled')).toBe(false);
  });

  it('shows the errors a handler returns or throws', async () => {
    const element = await mount({
      initialValues: { name: 'Ada' },
      submitHandler: () => ({ errors: { name: 'Taken' } }),
    });
    const failure = vi.fn();
    element.addEventListener('war-form-error', failure);
    expect(await element.submit()).toBe(false);
    expect(lines()).toEqual(['Taken']);
    element.submitHandler = () => Promise.reject(new Error('500'));
    expect(await element.submit()).toBe(false);
    await element.updateComplete;
    expect(element.shadowRoot!.textContent).toContain('The form could not be sent.');
    expect(failure).toHaveBeenCalledTimes(2);
  });

  it('leaves a valid submit to the browser when nothing handles it', async () => {
    await mount({ initialValues: { name: 'Ada' } });
    const seen: boolean[] = [];
    field<HTMLFormElement>('form').addEventListener('submit', (event) => {
      seen.push(event.defaultPrevented);
      event.preventDefault();
    });
    await send();
    expect(seen).toEqual([false]);
  });

  it('holds a submit made before its code has loaded', async () => {
    document.body.innerHTML = `<war-form><form><input name="a" value="1" /></form></war-form>`;
    const element = document.querySelector('war-form')!;
    const submitted = listenSubmit(element);
    await send();
    await element.getState();
    await settle();
    expect(submitted).toHaveBeenCalledOnce();
  });

  it('gives the browser its validation back when it leaves', async () => {
    const element = await mount();
    const form = field<HTMLFormElement>('form');
    expect(form.noValidate).toBe(true);
    element.remove();
    expect(form.noValidate).toBe(false);
  });
});

