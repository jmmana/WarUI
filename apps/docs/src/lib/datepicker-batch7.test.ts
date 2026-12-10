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
test('A21-F09 source attribution', async () => {
  const c = await open('DATE-A21-F09');
  await c.tap(c.day('2024-03-20'));
  await c.button('setValue');
  expect(c.log()).toContain('source selection');
  expect(c.log()).toContain('source api');
});

test('A21-F16 change waits for confirmation', async () => {
  const c = await open('DATE-A21-F16');
  await c.tap(c.day('2024-03-20'));
  expect(c.el.getValue()).toBe('2024-03-15');
  expect(c.el.hasAttribute('data-confirming')).toBe(true);
  await c.button('Reject');
  expect(c.el.getValue()).toBe('2024-03-15');
  expect(c.el.hasAttribute('data-confirming')).toBe(false);
  await c.tap(c.day('2024-03-21'));
  await c.button('Approve');
  await c.settle();
  expect(c.el.getValue()).toBe('2024-03-21');
});

test('A21-F18 and F25 record events', async () => {
  const c = await open('DATE-A21-F18');
  await c.tap(c.day('2024-03-20'));
  const names = c.el.eventLog.map((x) => x.name);
  expect(names.indexOf('before-selection-change')).toBeLessThan(
    names.indexOf('value-change'),
  );
  document.body.innerHTML = '';
  const d = await open('DATE-A21-F25');
  await d.tap(d.day('2024-03-20'));
  expect(d.el.eventLog.every((x) => x.name === 'value-change')).toBe(true);
  expect(d.el.eventLog.length).toBeGreaterThan(0);
});

test('A21-F21 disposal stops the listener', async () => {
  const c = await open('DATE-A21-F21');
  await c.tap(c.day('2024-03-20'));
  expect(c.log()).toContain('heard');
  await c.button('Dispose');
  await c.tap(c.day('2024-03-21'));
  expect(c.log().match(/heard/g)!.length).toBe(1);
});

test('A15-F11 modal popup', async () => {
  const c = await open('DATE-A15-F11');
  await c.show();
  expect(c.$('[part=popup]').dataset.modal).toBe('true');
});

test('A19-F26/F27 examples render', async () => {
  let c = await open('DATE-A19-F26');
  expect(c.$('[part=status]').dataset.status).toBe('error');
  document.body.innerHTML = '';
  c = await open('DATE-A19-F27');
  expect(c.el.hasAttribute('high-contrast')).toBe(true);
});
