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

async function open(id: string) {
  const module = (await import(`../examples/date-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await module.default.render(target, {});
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
type Ctx = Awaited<ReturnType<typeof open>>;
type Check = (c: Ctx) => Promise<void> | void;
const press = async (c: Ctx, key: string, init: KeyboardEventInit = {}) => {
  const target = (c.root.activeElement ??
    c.$('input[part=input]')) as HTMLElement;
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, ...init }),
  );
  await c.settle();
};
const value = (c: Ctx) => c.el.getValue();
const header = (c: Ctx) => c.text('[part=title]');

test('DATE-A10-F02: counters follow clicks and reset', async () => {
  const p = await open('DATE-A10-F02');
  await p.tap(p.day('2024-03-20'));
  expect(p.text(p.day('2024-03-20'))).toBe('20·1');
  await p.button('Reset counters');
  expect(p.text(p.day('2024-03-20'))).toBe('20');
});

test('DATE-A10-F06: one dot per event day', async () => {
  const p = await open('DATE-A10-F06');
  expect(p.all('.dot')).toHaveLength(5);
  await p.button('Dots on top');
  expect(p.$('.dots').dataset.position).toBe('top');
});

test('DATE-A10-F07: max+ on screen, exact number for readers', async () => {
  const p = await open('DATE-A10-F07');
  expect(p.text(`${p.day('2024-03-21')} .badge`)).toBe('99+');
  expect(p.$(p.day('2024-03-21')).getAttribute('aria-description')).toBe('120');
  await p.button('Hide zero values');
  expect(p.all('.badge')).toHaveLength(3);
});

test('DATE-A10-F08: overflow counts the hidden dots', async () => {
  const p = await open('DATE-A10-F08');
  expect(p.all('.dot')).toHaveLength(2);
  expect(p.text('.more')).toBe('+4');
  await p.button('Hide sport');
  expect(p.text('.more')).toBe('+2');
});

test('DATE-A22-F14: rendered price, description and slot', async () => {
  const p = await open('DATE-A22-F14');
  const cell = p.day('2024-03-21');
  expect(p.text(cell)).toContain('$');
  expect(p.$(cell).getAttribute('aria-description')).toContain('Fare');
  await p.button('Slotted content');
  expect(p.$(`${cell} slot`).getAttribute('name')).toBe('day-2024-03-21');
});
