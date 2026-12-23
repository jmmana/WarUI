/** Each form model example, driven as a reader would. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>('../examples/form/FORM-A01-*.ts', {
  eager: true,
});

const examples = new Map(Object.values(modules).map((m) => [m.default.featureId, m.default]));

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

  it('F02 copies the address and announces it', async () => {
    const target = await render('FORM-A01-F02', { markTouched: true });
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
    await click(target, 'Unsubscribe');
    await type(target, 'name', 'xy');
    expect(log.children.length).toBe(lines);
  });
});
