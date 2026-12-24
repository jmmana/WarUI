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
const input = (c: Ctx) => c.$('input[part=input]') as HTMLInputElement;

test('A19-F01 disabled', async () => {
  const c = await open('DATE-A19-F01');
  expect(input(c).disabled).toBe(true);
  await c.button('Enable');
  expect(input(c).disabled).toBe(false);
  await c.button('Disable');
  expect(c.el.hasAttribute('disabled')).toBe(true);
});

test('A19-F02 read-only', async () => {
  const c = await open('DATE-A19-F02');
  expect(input(c).readOnly).toBe(true);
  await c.type('2024-04-01');
  expect(c.el.getValue()).toBe('2024-03-15');
});

test('A19-F05 open reflected', async () => {
  const c = await open('DATE-A19-F05');
  expect(c.el.hasAttribute('open')).toBe(false);
  await c.button('Toggle');
  expect(c.el.hasAttribute('open')).toBe(true);
  expect(c.log()).toContain('"open":true');
});

test('A19-F06 helper text', async () => {
  const c = await open('DATE-A19-F06');
  expect(c.text('[part=description]')).toBe('Pick the delivery date.');
});

test('A19-F07 error message', async () => {
  const c = await open('DATE-A19-F07');
  expect(c.text('[part=error]')).toContain('next 30 days');
  await c.button('Clear error');
  expect(c.root.querySelector('[part=error]')).toBeNull();
});

test('A19-F14 clearable', async () => {
  const c = await open('DATE-A19-F14');
  await c.tap('[part=clear]');
  expect(c.el.getValue()).toBeNull();
  expect(c.log()).toContain('cleared');
});

test('A19-F16 today button', async () => {
  const c = await open('DATE-A19-F16');
  await c.tap('[part=today-button]');
  expect(c.el.getValue()).toBe('2024-03-21');
});

test('A19-F17 clear button', async () => {
  const c = await open('DATE-A19-F17');
  expect(c.el.getValue()).toBe('2024-03-15');
  await c.tap('[part=clear-button]');
  expect(c.el.getValue()).toBeNull();
});

test('A19-F18/F20 confirm mode', async () => {
  const c = await open('DATE-A19-F20');
  await c.tap(c.day('2024-03-20'));
  expect(c.el.getValue()).toBe('2024-03-10');
  await c.tap('[part=confirm]');
  expect(c.el.getValue()).toBe('2024-03-20');
  await c.show();
  await c.tap(c.day('2024-03-22'));
  await c.tap('[part=cancel]');
  expect(c.el.getValue()).toBe('2024-03-20');
  const d = await open('DATE-A19-F18');
  expect(d.root.querySelector('[part=confirm]')).not.toBeNull();
});

test('A19-F24 required picker starts empty', async () => {
  const c = await open('DATE-A19-F24');
  expect(c.el.required).toBe(true);
  expect(c.el.getValue()).toBeNull();
  await c.show();
  await c.tap(c.day('2024-03-20'));
  expect(c.el.getValue()).toBe('2024-03-20');
});

test('A19-F25 state API', async () => {
  const c = await open('DATE-A19-F25');
  await c.button('readonly');
  await c.button('invalid');
  expect(c.log()).toContain('readonly=true');
  expect(c.el.hasAttribute('invalid')).toBe(true);
});

test('A21 payload, input and navigation events', async () => {
  let c = await open('DATE-A21-F01');
  await c.tap(c.day('2024-03-20'));
  expect(c.log()).toContain('"value":"2024-03-20"');
  c = await open('DATE-A21-F02');
  const field = input(c);
  field.value = '2024-03-2';
  field.dispatchEvent(new Event('input', { bubbles: true }));
  await c.settle();
  expect(c.log()).toContain('input-change');
  c = await open('DATE-A21-F06');
  await c.tap('[part=next]');
  expect(c.log()).toContain('"direction":"next"');
  c = await open('DATE-A21-F05');
  await c.button('setView year');
  expect(c.log()).toContain('"view":"year"');
});

test('A21-F03/F10/F17 open events and hook', async () => {
  let c = await open('DATE-A21-F10');
  await c.button('show()');
  expect(c.el.open).toBe(true);
  await c.button('hide()');
  expect(c.el.open).toBe(false);
  expect(c.log()).toContain('open-change');
  c = await open('DATE-A21-F17');
  await c.button('show()');
  expect(c.el.open).toBe(false);
  expect(c.log()).toContain('cancelled');
  c = await open('DATE-A21-F03');
  await c.button('Toggle');
  expect(c.log()).toContain('"open":true');
});

test('A21-F08 range violation', async () => {
  const c = await open('DATE-A21-F08');
  await c.button('selectDate 2024-04-02');
  expect(c.log()).toContain('range-violation');
  expect(c.el.getValue()).toBe('2024-03-25');
});

test('A21-F11/F20 clear and silent clear', async () => {
  let c = await open('DATE-A21-F11');
  await c.button('clear()');
  expect(c.log()).toContain('clear() -> true');
  c = await open('DATE-A21-F20');
  await c.button('clear({ silent: true })');
  expect(c.el.getValue()).toBeNull();
  expect(c.log()).not.toContain('cleared {');
  expect(c.log()).toContain('cleared silently');
});

test('A21-F12/F13/F14 imperative navigation and validity', async () => {
  let c = await open('DATE-A21-F12');
  await c.button('goToMonth(2025, 6)');
  expect(c.text('[part=title]')).toContain('June 2025');
  c = await open('DATE-A21-F13');
  await c.button('setView month');
  await c.button('setView decade');
  expect(c.log()).toContain('month true');
  expect(c.log()).toContain('decade false');
  c = await open('DATE-A21-F14');
  await c.button('checkValidity()');
  expect(c.log()).toContain('valid');
});
