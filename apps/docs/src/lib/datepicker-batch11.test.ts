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
test('A10-F20 state parts', async () => {
  const c = await open('DATE-A10-F20');
  expect(c.$(c.day('2024-03-15')).getAttribute('part')).toContain(
    'day-selected',
  );
  expect(c.$(c.day('2024-03-20')).getAttribute('part')).toContain(
    'day-disabled',
  );
  expect(c.$(c.day('2024-03-29')).getAttribute('part')).toContain(
    'day-holiday',
  );
  expect(c.$(c.day('2024-03-16')).getAttribute('part')).toContain(
    'day-weekend',
  );
});

test('A14-F13 bidi marks are stripped on input', async () => {
  const c = await open('DATE-A14-F13');
  await c.type('‏2024-03-20‎');
  expect(c.input()).toBe('2024-03-20');
  expect(c.el.getValue()).toBe('2024-03-20');
});

test('A14-F13 copy wraps text in isolates', async () => {
  const c = await open('DATE-A14-F13');
  const data = new Map<string, string>();
  const event = new Event('copy', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: { setData: (t: string, v: string) => data.set(t, v) },
  });
  c.$('input[part=input]').dispatchEvent(event);
  expect(data.get('text/plain')).toMatch(/^⁦.*⁩$/);
});

test('A14-F22 slide direction follows the reading direction', async () => {
  const c = await open('DATE-A14-F22');
  await c.tap('[part=next]');
  expect(c.$('[role=grid]').dataset.slide).toBe('forward');
  await c.tap('[part=previous]');
  expect(c.$('[role=grid]').dataset.slide).toBe('backward');
});
