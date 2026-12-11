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
test('A21-F04 focus and blur fire at the component boundary', async () => {
  const c = await open('DATE-A21-F04');
  const cells = c.all('[data-cell]');
  const outside = document.createElement('button');
  document.body.append(outside);
  cells[3]!.dispatchEvent(
    new FocusEvent('focusin', {
      bubbles: true,
      composed: true,
      relatedTarget: outside,
    }),
  );
  cells[4]!.dispatchEvent(
    new FocusEvent('focusin', {
      bubbles: true,
      composed: true,
      relatedTarget: cells[3]!,
    }),
  );
  cells[4]!.dispatchEvent(
    new FocusEvent('focusout', {
      bubbles: true,
      composed: true,
      relatedTarget: cells[5]!,
    }),
  );
  cells[4]!.dispatchEvent(
    new FocusEvent('focusout', {
      bubbles: true,
      composed: true,
      relatedTarget: outside,
    }),
  );
  await c.settle();
  expect(c.log()!.match(/focus/g)).toHaveLength(1);
  expect(c.log()!.match(/blur/g)).toHaveLength(1);
});

test('A10-F26 render stats', async () => {
  const c = await open('DATE-A10-F26');
  const before = c.el.renderStats.cells;
  expect(before).toBeGreaterThan(80);
  await c.button('refreshCells()');
  expect(c.el.renderStats.cells).toBeGreaterThan(before);
});
