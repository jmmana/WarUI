import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

HTMLElement.prototype.attachInternals = function () {
  const internals = {
    value: null as unknown,
    validity: { valid: true },
    willValidate: true,
    validationMessage: '',
    setFormValue(value: unknown) {
      internals.value = value;
    },
    setValidity: () => undefined,
    checkValidity: () => true,
    reportValidity: () => true,
  };
  (this as unknown as { fake: typeof internals }).fake = internals;
  return internals as unknown as ElementInternals;
};

afterEach(() => {
  document.body.innerHTML = '';
  history.replaceState(null, '', location.pathname);
});

const wait = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));

async function open(id: string, values: Parameters<Example['render']>[1] = {}) {
  const module = (await import(`../examples/date-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await module.default.render(target, values);
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  const root = el.shadowRoot!;
  const settle = async () => {
    await el.updateComplete;
    await wait();
    await el.updateComplete;
  };
  await settle();
  const all = (s: string) => [...root.querySelectorAll<HTMLElement>(s)];
  const $ = (s: string) => root.querySelector<HTMLElement>(s)!;
  const text = (s: string) => $(s).textContent!.replace(/\s+/g, ' ').trim();
  const tap = async (s: string) => {
    $(s).click();
    await settle();
  };
  const button = async (label: string) => {
    [...target.querySelectorAll<HTMLElement>('war-button')]
      .find((b) => b.textContent === label)!
      .click();
    await settle();
  };
  const preset = (name: string) => tap(`[data-preset="${name}"]`);
  const day = (iso: string) => `[data-day="${iso}"]`;
  const range = () => `${el.rangeValue?.start}..${el.rangeValue?.end}`;
  const log = () =>
    target.querySelector('[aria-label="Event log"]')!.textContent;
  const type = async (value: string) => {
    const input = $('input[part=input]') as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new FocusEvent('blur'));
    await settle();
  };
  const input = () => ($('input[part=input]') as HTMLInputElement).value;
  const pointer = async (s: string, name: string, x: number, y: number) => {
    $(s).dispatchEvent(
      new PointerEvent(name, {
        bubbles: true,
        clientX: x,
        clientY: y,
        pointerType: 'touch',
      }),
    );
    await settle();
  };
  const show = async () => {
    el.show();
    await settle();
  };
  return {
    el,
    root,
    target,
    settle,
    all,
    $,
    text,
    tap,
    button,
    preset,
    day,
    range,
    log,
    type,
    input,
    pointer,
    show,
  };
}
test('A16-F14 range is announced', async () => {
  const c = await open('DATE-A16-F14');
  await c.tap(c.day('2024-03-11'));
  await c.tap(c.day('2024-03-14'));
  expect(c.text('[part=live]')).toContain('2024');
});

test('A16-F15 focus ring tokens are applied', async () => {
  const c = await open('DATE-A16-F15', {
    focusRingWidth: 4,
    focusRingOffset: 3,
  });
  expect(c.el.style.getPropertyValue('--war-dtp-focus-width')).toBe('4px');
  expect(c.el.style.getPropertyValue('--war-dtp-focus-offset')).toBe('3px');
});

test('A16-F16 high contrast sets the host attribute', async () => {
  const c = await open('DATE-A16-F16', { highContrast: true });
  expect(c.el.hasAttribute('high-contrast')).toBe(true);
  expect(c.all('[data-cell][aria-disabled=true]').length).toBeGreaterThan(0);
});

test('A16-F17 forced colors example renders high contrast', async () => {
  const c = await open('DATE-A16-F17');
  expect(c.el.hasAttribute('high-contrast')).toBe(true);
});

test('A16-F21 comfortable density, no drag', async () => {
  const c = await open('DATE-A16-F21');
  expect(c.el.density).toBe('comfortable');
  expect(c.el.dragSelect).toBe(false);
});

test('A16-F23 parse preview is shown while typing', async () => {
  const c = await open('DATE-A16-F23');
  const input = c.$('input[part=input]') as HTMLInputElement;
  input.value = '2024-03-20';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await c.settle();
  expect(c.all('[part=parse-preview]').length).toBe(1);
});

test('A16-F26 and F27 open as a sheet on small screens', async () => {
  for (const id of ['DATE-A16-F26', 'DATE-A16-F27']) {
    document.body.innerHTML = '';
    const c = await open(id);
    await c.show();
    expect(c.el.open, id).toBe(true);
    expect(c.all('[part=sheet]').length, id).toBe(1);
  }
});
