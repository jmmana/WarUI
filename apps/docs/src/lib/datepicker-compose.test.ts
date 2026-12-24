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
const off = (c: Ctx, iso: string) =>
  c.$(c.day(iso)).getAttribute('aria-disabled') === 'true' ||
  (c.$(c.day(iso)) as HTMLButtonElement).disabled;
const printed = async (c: Ctx) => {
  await c.button('getValue()');
  return c.log();
};

test('A22-F01/F03 inline', async () => {
  let c = await open('DATE-A22-F01');
  expect(c.root.querySelector('input')).toBeNull();
  await c.tap(c.day('2024-03-20'));
  expect(c.el.getValue()).toBe('2024-03-20');
  c = await open('DATE-A22-F03');
  await c.tap(c.day('2024-03-11'));
  c.$(c.day('2024-03-14')).dispatchEvent(new MouseEvent('mouseenter'));
  await c.settle();
  expect(c.all('[data-preview]').length).toBeGreaterThan(0);
});

test('A22-F04 read-only', async () => {
  const c = await open('DATE-A22-F04');
  await c.tap(c.day('2024-03-20'));
  expect(c.el.getValue()).toBe('2024-03-15');
  await c.button('Make editable');
  await c.tap(c.day('2024-03-20'));
  expect(c.el.getValue()).toBe('2024-03-20');
});

test('A22-F05/F07/F11 layout', async () => {
  let c = await open('DATE-A22-F05');
  expect(c.all('[role=grid]').length).toBe(2);
  c = await open('DATE-A22-F07');
  expect(c.all('[aria-label=Hours] button').length).toBe(24);
  expect(c.all('[data-day]').length).toBeGreaterThan(27);
  c = await open('DATE-A22-F11');
  await c.button('Show July');
  expect(c.text('[part=title]')).toContain('July');
});

test('A22-F15/F16/F20 presets, footer, unstyled', async () => {
  let c = await open('DATE-A22-F15');
  await c.preset('tomorrow');
  expect(c.el.getValue()).toBe('2024-03-22');
  c = await open('DATE-A22-F16');
  for (const part of ['today-button', 'clear-button', 'cancel', 'confirm'])
    expect(c.root.querySelector(`[part=${part}]`)).not.toBeNull();
  c = await open('DATE-A22-F20');
  expect(c.el.hasAttribute('unstyled')).toBe(true);
  expect(c.$(c.day('2024-03-15')).hasAttribute('data-selected')).toBe(true);
  expect(c.$(c.day('2024-03-21')).hasAttribute('data-today')).toBe(true);
});

test('A23 value types', async () => {
  expect(await printed(await open('DATE-A23-F01'))).toContain(
    'Date 2024-03-15',
  );
  expect(await printed(await open('DATE-A23-F07'))).toContain('1710460800000');
  expect(await printed(await open('DATE-A23-F22'))).toContain('epochDay');
});

test('A23-F15/F16 invalid and form', async () => {
  let c = await open('DATE-A23-F15');
  await c.button('value = "nonsense"');
  expect(c.log()).toContain('invalid');
  await c.button('value = null');
  expect(c.el.getValue()).toBeNull();
  c = await open('DATE-A23-F16');
  expect((c.el as unknown as { fake: { value: unknown } }).fake.value).toBe(
    '2024-03-15',
  );
});

test('A24-F10/F11 async availability', async () => {
  let c = await open('DATE-A24-F10');
  await new Promise((r) => setTimeout(r, 60));
  await c.settle();
  expect(off(c, '2024-03-12')).toBe(true);
  expect(off(c, '2024-03-13')).toBe(false);
  c = await open('DATE-A24-F11');
  await c.tap('[part=next]');
  await c.tap('[part=previous]');
  const count = () => (c.log()!.match(/request/g) ?? []).length;
  expect(count()).toBe(2);
  await c.button('reloadAvailability()');
  expect(count()).toBe(3);
});
