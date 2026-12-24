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

test('A13-F07/F08 secondary calendars annotate days', async () => {
  for (const id of ['DATE-A13-F07', 'DATE-A13-F08']) {
    const c = await open(id);
    const cell = c.$(c.day('2024-03-15'));
    expect(cell.textContent!.replace(/\s+/g, '').length).toBeGreaterThan(2);
    const plain = (await open('DATE-A05-F01')).$('[data-day="2024-03-15"]');
    expect(cell.textContent!.trim()).not.toBe(plain.textContent!.trim());
  }
});

test('A13-F09 week start', async () => {
  const c = await open('DATE-A13-F09');
  const first = () => c.all('[data-day]')[0]!.getAttribute('data-day');
  await c.button('Saturday');
  expect(new Date(first()!).getUTCDay()).toBe(6);
  await c.button('Sunday');
  expect(new Date(first()!).getUTCDay()).toBe(0);
  await c.button('Monday');
  expect(new Date(first()!).getUTCDay()).toBe(1);
});

test('A13-F10 Arabic-Indic digits', async () => {
  const c = await open('DATE-A13-F10');
  expect(c.$(c.day('2024-03-15')).textContent).toMatch(/[\u0660-\u0669]/);
});

test('A13-F14 date-only value is the picked day', async () => {
  const c = await open('DATE-A13-F14');
  await c.tap(c.day('2024-03-20'));
  expect(c.el.getValue()).toBe('2024-03-20');
});

test('A13-F15 payload is an ISO string with offset', async () => {
  const c = await open('DATE-A13-F15');
  await c.tap(c.day('2024-03-20'));
  expect(String(c.el.getValue())).toMatch(/^2024-03-20T\d\d:\d\d.*\+01:00$/);
  expect(c.log()).toContain('value-change');
});

test('A13-F16 Tokyo offset', async () => {
  const c = await open('DATE-A13-F16');
  expect(c.input()).toBe('2024-03-15 10:30');
  expect(String(c.el.getValue())).toContain('+09:00');
});

test('A13-F17 wall time follows the display zone', async () => {
  const c = await open('DATE-A13-F17');
  expect(c.input()).toBe('2024-03-15 10:30');
  await c.button('Tokyo');
  expect(c.input()).toBe('2024-03-15 19:30');
  await c.button('New York');
  expect(c.input()).toBe('2024-03-15 06:30');
});

test('A13-F18 UTC suffix', async () => {
  const c = await open('DATE-A13-F18');
  await c.tap(c.day('2024-03-20'));
  expect(String(c.el.getValue())).toMatch(/Z$/);
});

test('A13-F20 overlap option', async () => {
  const c = await open('DATE-A13-F20');
  await c.type('2024-11-03 01:30');
  const early = String(c.el.getValue());
  await c.button('later');
  await c.type('2024-11-03 01:31');
  await c.type('2024-11-03 01:30');
  const late = String(c.el.getValue());
  expect(early).toContain('-04:00');
  expect(late).toContain('-05:00');
});

test('A13-F22 zone indicator', async () => {
  const c = await open('DATE-A13-F22');
  await c.button('name');
  expect(c.el.zoneDisplay).toBe('name');
  expect(c.input()).toMatch(/JST|GMT\+9|Tokyo/);
});

test('A13-F23 today follows the zone', async () => {
  const c = await open('DATE-A13-F23');
  expect(today(c)).toBe('2024-03-15');
  await c.button('Tokyo');
  expect(today(c)).toBe('2024-03-16');
});
