/** Each form model example, driven as a reader would. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';
import selectorDemo from './form-selector-demo.js';
import valuesDemo from './form-values-demo.js';

const modules = import.meta.glob<{ default: Example }>('../examples/form/FORM-A01-*.ts', {
  eager: true,
});

const examples = new Map<string, Pick<Example, 'render'>>([
  ...Object.values(modules).map((m) => [m.default.featureId, m.default] as const),
  // Demos of functions that are not complete yet.
  ['values', valuesDemo],
  ['selector', selectorDemo],
]);

const render = async (id: string, values: Record<string, string | boolean> = {}) => {
  const target = document.body.appendChild(document.createElement('div'));
  await examples.get(id)!.render(target, values);
  return target;
};

const panel = (target: HTMLElement) =>
  JSON.parse(target.querySelector('pre')!.textContent!) as Record<string, never>;

const click = async (target: HTMLElement, text: string) => {
  [...target.querySelectorAll('button')].find((b) => b.textContent === text)!.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const type = async (target: HTMLElement, name: string, value: string) => {
  const input = target.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
  input.value = value;
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const getValue = (target: HTMLElement, name: string) =>
  target.querySelector<HTMLInputElement>(`[name="${name}"]`)!.value;

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('form model examples', () => {
  it('F01 shows the preset and keeps the initial values', async () => {
    const target = await render('FORM-A01-F01', { preset: 'partial' });
    expect(getValue(target, 'name')).toBe('Ada Lovelace');
    await type(target, 'name', 'Grace');
    expect(panel(target)['name']).toBe('Ada Lovelace');
  });

  it('copies the address and announces it', async () => {
    const target = await render('values', { markTouched: true });
    await click(target, 'Copy billing to shipping');
    expect(getValue(target, 'shipping.city')).toBe('London');
    expect(target.querySelector('[role="status"]')!.textContent).toBe('Shipping address copied');
    expect(panel(target)['touched']).toEqual({ shipping: { street: true, city: true } });
  });

  it('F03 shows the badge only while a field differs', async () => {
    const target = await render('FORM-A01-F03');
    const badge = target.querySelector<HTMLElement>('[data-badge="city"]')!;
    const save = target.querySelector('[type="submit"]')!;
    await type(target, 'city', 'Cali');
    expect([badge.hidden, save.getAttribute('aria-disabled')]).toEqual([false, 'false']);
    await type(target, 'city', 'London');
    expect([badge.hidden, save.getAttribute('aria-disabled')]).toEqual([true, 'true']);
  });

  it('F04 marks every field touched', async () => {
    const target = await render('FORM-A01-F04');
    const name = target.querySelector<HTMLInputElement>('[name="name"]')!;
    name.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await vi.waitFor(() => expect(name.getAttribute('aria-invalid')).toBe('true'));
    await click(target, 'Mark all');
    expect(panel(target)['touchedFields']).toEqual({ name: true, email: true, password: true });
  });

  it('F05 keeps pristine the opposite of dirty', async () => {
    const target = await render('FORM-A01-F05');
    await type(target, 'title', 'Other');
    expect(panel(target)['dirtyAndTouched']).toEqual([true, false]);
    expect(panel(target)['pristineAndUntouched']).toEqual([false, true]);
  });

  it('F06 writes nested values unless creation is off', async () => {
    const off = await render('FORM-A01-F06', { create: false });
    await click(off, 'Set meta.tags.primary');
    expect(off.querySelector('[role="status"]')!.textContent).toContain('Not written');
    document.body.innerHTML = '';
    const on = await render('FORM-A01-F06', { create: true });
    await click(on, 'Set meta.tags.primary');
    expect(panel(on)['values']).toMatchObject({ meta: { tags: { primary: 'vip' } } });
  });

  it('F07 moves an item, keeping focus and announcing its place', async () => {
    const target = await render('FORM-A01-F07');
    const down = target.querySelector<HTMLButtonElement>('[aria-label="Move item 1 down"]')!;
    down.focus();
    down.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(getValue(target, 'lines[1].title')).toBe('Design');
    expect(document.activeElement).toBe(down);
    expect(target.querySelector('[role="status"]')!.textContent).toBe('Item moved to position 2');
  });

  it('F08 asks before discarding and then resets', async () => {
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    const target = await render('FORM-A01-F08', { confirm: false });
    await type(target, 'city', 'Cali');
    await click(target, 'Reset');
    expect(getValue(target, 'city')).toBe('London');
  });

  it('F15 logs each change until unsubscribed', async () => {
    const target = await render('FORM-A01-F15');
    await type(target, 'name', 'x');
    const log = target.querySelector('[data-log]')!;
    const lines = log.children.length;
    expect(lines).toBeGreaterThan(0);
    await click(target, 'Subscribe / unsubscribe');
    await type(target, 'name', 'xy');
    expect(log.children.length).toBe(lines);
    await click(target, 'Clear log');
    expect(log.children.length).toBe(0);
  });

  it('F09 reverts only the chosen part', async () => {
    const target = await render('FORM-A01-F09', { path: 'address' });
    await type(target, 'address.city', 'Cali');
    await type(target, 'contact.email', 'x@y.co');
    await click(target, 'Revert address');
    expect(getValue(target, 'address.city')).toBe('London');
    expect(getValue(target, 'contact.email')).toBe('x@y.co');
  });

  it('F10 keeps what was typed during the save', async () => {
    const target = await render('FORM-A01-F10', { latency: '20' as never, keep: true });
    await type(target, 'title', 'Final');
    await click(target, 'Save');
    await type(target, 'owner', 'Grace');
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(panel(target)['dirtyFields']).toEqual({ owner: true });
    expect(panel(target)['initialValues']).toEqual({ title: 'Final', owner: 'Ada' });
  });

  it('F11 shares the unchanged branch and refuses writes', async () => {
    const target = await render('FORM-A01-F11');
    await type(target, 'contact.email', 'x@y.co');
    expect(panel(target)).toEqual({ root: 'changed', address: 'same', contact: 'changed' });
    await click(target, 'Try to mutate');
    expect(target.querySelector('[role="status"]')!.textContent).toContain('threw');
  });

  it.each([
    [true, 1],
    [false, 3],
  ])('F12 with batch %s counts %i', async (batch, count) => {
    const target = await render('FORM-A01-F12', { batch });
    await click(target, 'Choose Colombia');
    expect(panel(target)['notifications']).toBe(count);
  });

  it('F13 restores a snapshot', async () => {
    const target = await render('FORM-A01-F13');
    await click(target, 'Take snapshot');
    await type(target, 'plan', 'Pro');
    target.querySelector<HTMLButtonElement>('[data-snapshots] button')!.click();
    expect(getValue(target, 'plan')).toBe('Basic');
  });

  it('counts only the slice a selector takes', async () => {
    const target = await render('selector', { equality: 'shallow' });
    await type(target, 'note', 'hello');
    expect(panel(target)['notifications']).toBe(0);
    await type(target, 'country', 'Peru');
    expect(panel(target)['notifications']).toBe(1);
  });

  it('F17 counts only when isDirty flips', async () => {
    const target = await render('FORM-A01-F17');
    await type(target, 'name', 'a');
    await type(target, 'name', 'ab');
    expect(panel(target)['renders']).toBe(1);
  });

  it('F19 previews only the changes', async () => {
    const target = await render('FORM-A01-F19', { arrayPolicy: 'items' });
    expect(panel(target)).toEqual({});
    await type(target, 'tags[1]', 'art');
    expect(panel(target)).toEqual({ tags: [null, 'art'] });
  });
});
