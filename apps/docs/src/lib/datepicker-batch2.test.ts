import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';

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
test('A07-F05 milliseconds are shown with the step', async () => {
  const c = await open('DATE-A07-F05');
  expect(c.input()).toBe('10:04:05.250');
  expect(c.el.millisecondStep).toBe(50);
});

test('A07-F09 typed time is parsed on blur', async () => {
  const c = await open('DATE-A07-F09');
  await c.type('9:15 pm');
  expect(String(c.el.getValue())).toContain('21:15');
});

test('A07-F16 Now rounds to the step', async () => {
  const c = await open('DATE-A07-F16');
  c.$('[part=now-button]').click();
  await c.settle();
  expect(String(c.el.getValue())).toContain('09:05');
});

test('A07-F22 legend is shown', async () => {
  const c = await open('DATE-A07-F22');
  expect(c.all('[part=shortcuts]').length).toBe(1);
});

test('A04-F15 legend is shown for the day grid', async () => {
  const c = await open('DATE-A04-F15');
  expect(c.all('[part=shortcuts]').length).toBe(1);
});

test('A06-F23 drag selects a range', async () => {
  const c = await open('DATE-A06-F23');
  const d = (iso: string) => c.$(c.day(iso));
  d('2024-03-12').dispatchEvent(
    new PointerEvent('pointerdown', { bubbles: true }),
  );
  d('2024-03-14').dispatchEvent(
    new PointerEvent('pointerenter', { bubbles: true }),
  );
  d('2024-03-14').dispatchEvent(
    new PointerEvent('pointerup', { bubbles: true }),
  );
  await c.settle();
  expect(c.range()).toBe('2024-03-12..2024-03-14');
});
