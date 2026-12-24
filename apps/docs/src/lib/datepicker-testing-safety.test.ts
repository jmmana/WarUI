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
const today = (c: Ctx) =>
  c.root.querySelector('[data-today]')?.getAttribute('data-day');
const inMonth = (c: Ctx) =>
  c.all('[data-day]:not([data-outside-month])').length;

test('A27-F02/F03 selectors', async () => {
  let c = await open('DATE-A27-F02');
  await c.button('List parts');
  expect(c.log()).toContain('title');
  c = await open('DATE-A27-F03');
  await c.button('Read state');
  expect(c.log()).toContain('selected 2024-03-15 today 2024-03-21');
});

test('A27-F04/F05 clock and today', async () => {
  expect(today(await open('DATE-A27-F04'))).toBe('2030-01-05');
  expect(today(await open('DATE-A27-F05'))).toBe('2024-03-08');
});

test('A27-F20 event order', async () => {
  const c = await open('DATE-A27-F20');
  await c.button('Open');
  await c.tap(c.day('2024-03-20'));
  expect(c.log()).toContain('before-open');
  expect(c.log()).toContain('value-change');
});

test('A28-F06 bad value', async () => {
  const c = await open('DATE-A28-F06');
  await c.button('value = "31/31/31"');
  expect(c.log()).toContain('invalid');
});

test('A29-F01 markup stays text', async () => {
  const c = await open('DATE-A29-F01');
  expect(c.text('[part=description]')).toContain('<img');
  expect(c.root.querySelector('img')).toBeNull();
});

test('A29-F06 nonsense input', async () => {
  const c = await open('DATE-A29-F06');
  await c.button('Type "soon"');
  expect(c.log()).toContain('parse-error');
  expect(c.el.getValue()).toBe('2024-03-15');
});

test('A29-F07 leap years', async () => {
  const c = await open('DATE-A29-F07');
  expect(inMonth(c)).toBe(29);
  await c.button('February 2023');
  expect(inMonth(c)).toBe(28);
  await c.button('February 2100');
  expect(inMonth(c)).toBe(28);
});

test('A29-F08 clamped paging', async () => {
  const c = await open('DATE-A29-F08');
  c.$('[data-cell][tabindex="0"]').focus();
  await press(c, 'PageDown');
  expect(c.root.activeElement?.getAttribute('data-day')).toBe('2024-02-29');
});

test('A29-F09/F11/F12 bounds, pivot, DST', async () => {
  let c = await open('DATE-A29-F09');
  await c.button('Type 9999-01-01');
  expect(c.log()).toContain('range-violation');
  expect(c.el.getValue()).toBe('2030-12-31');
  c = await open('DATE-A29-F11');
  await c.button('Type 15/03/30');
  expect(c.el.getValue()).toBe('2030-03-15');
  await c.button('Type 15/03/70');
  expect(c.el.getValue()).toBe('1970-03-15');
  c = await open('DATE-A29-F12');
  await c.tap(c.day('2024-03-10'));
  expect(c.el.getValue()).toBe('2024-03-10');
});

test('A29-F20 structured validation', async () => {
  const c = await open('DATE-A29-F20');
  expect(c.el.required).toBe(true);
});

test('A27-F12/F13 test mode and pinned text', async () => {
  let c = await open('DATE-A27-F12');
  expect(c.el.hasAttribute('no-animation')).toBe(true);
  c = await open('DATE-A27-F13');
  expect(c.input()).toBe('15 mars 2024');
});

test('A28-F07 conflicts', async () => {
  const c = await open('DATE-A28-F07');
  await c.button('getConstraintConflicts()');
  expect(c.log()).not.toContain('none');
});

test('A29-F13 paste', async () => {
  const c = await open('DATE-A29-F13');
  await c.button('Paste "<b>x</b>"');
  expect(c.log()).toContain('accepted false');
  await c.button('Paste " 2024-04-02 "');
  expect(c.el.getValue()).toBe('2024-04-02');
});

test('A29-F18 malformed option', async () => {
  const c = await open('DATE-A29-F18');
  expect(c.all('[data-day]').length).toBeGreaterThan(27);
});
