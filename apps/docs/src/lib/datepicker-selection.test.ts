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

test('A05-F01 single selection', async () => {
  const c = await open('DATE-A05-F01');
  await c.tap(c.day('2024-03-20'));
  expect(value(c)).toBe('2024-03-20');
  await c.tap(c.day('2024-03-21'));
  expect(value(c)).toBe('2024-03-21');
  expect(c.log()).toContain('value-change');
});

test('A05-F04/F07 range with partial value', async () => {
  const c = await open('DATE-A05-F07');
  await c.tap(c.day('2024-03-11'));
  expect(c.el.rangeValue?.start).toBe('2024-03-11');
  expect(c.el.rangeValue?.end ?? null).toBeNull();
  expect(c.log()).toContain('"complete":false');
  await c.tap(c.day('2024-03-14'));
  expect(c.range()).toBe('2024-03-11..2024-03-14');
  expect(c.log()).toContain('"complete":true');
});

test('A05-F08 range output waits for both ends and is formatted', async () => {
  const c = await open('DATE-A05-F08');
  expect(c.el.getRangeOutput()).toBeNull();
  c.el.setRange('2024-03-20');
  expect(c.el.getRangeOutput()).toBeNull();
  c.el.setRange('2024-03-10', '2024-03-20');
  expect(c.el.getRangeOutput()).toEqual({
    start: '10/03/2024',
    end: '20/03/2024',
  });
});

test('A05-F12 week value', async () => {
  const c = await open('DATE-A05-F12');
  expect(c.el.getValue()).toEqual({
    week: '2025-W01',
    start: '2024-12-30',
    end: '2025-01-05',
  });
});

test('A05-F08/F12 controls change the live picker', async () => {
  const module = await import('../examples/date-picker/DATE-A05-F12.ts');
  expect(module.default.controls.map((c) => c.name)).toEqual([
    'weekNumbering',
    'valueFormat',
  ]);
  const target = document.createElement('div');
  document.body.append(target);
  await module.default.render(target, { valueFormat: '' });
  expect(target.querySelector('war-date-time-picker')!.valueFormat).toBe('');
});

test('A05-F09 length limits', async () => {
  const c = await open('DATE-A05-F09');
  await c.tap(c.day('2024-03-11'));
  await c.tap(c.day('2024-03-12'));
  expect(c.log()).toContain('range-invalid');
  expect(c.el.rangeValue?.end ?? null).toBeNull();
  await c.tap(c.day('2024-03-14'));
  expect(c.range()).toBe('2024-03-11..2024-03-14');
});

test('A05-F10 disabled dates in range', async () => {
  const c = await open('DATE-A05-F10');
  await c.tap(c.day('2024-03-12'));
  await c.tap(c.day('2024-03-16'));
  expect(c.log()).toContain('range-invalid');
  await c.button('Policy allow');
  await c.tap(c.day('2024-03-12'));
  await c.tap(c.day('2024-03-16'));
  expect(c.range()).toBe('2024-03-12..2024-03-16');
});

test('A05-F11 week selection', async () => {
  const c = await open('DATE-A05-F11');
  const days = c.all('[data-day]');
  expect(days.length).toBeGreaterThan(27);
  await c.tap(c.day('2024-03-20'));
  expect(c.log()).toContain('value-change');
  expect(JSON.stringify(value(c))).toContain('2024');
});

test('A05-F13/F14/F15 period modes', async () => {
  for (const id of ['DATE-A05-F13', 'DATE-A05-F14', 'DATE-A05-F15']) {
    const c = await open(id);
    expect(c.all('[data-day]').length).toBe(0);
    const cells = c.all('[data-cell]');
    expect(cells.length).toBeGreaterThan(3);
    cells[1]!.click();
    await c.settle();
    expect(value(c)).toBeTruthy();
  }
});

test('A05-F19 mode switch', async () => {
  const c = await open('DATE-A05-F19');
  await c.button('month');
  expect(c.el.mode).toBe('month');
  expect(c.log()).toContain('mode-change');
  await c.button('date');
  expect(c.all('[data-day]').length).toBeGreaterThan(27);
});

test('A05-F21 programmatic selection', async () => {
  const c = await open('DATE-A05-F21');
  await c.button('selectDate 2024-03-25');
  expect(value(c)).toBe('2024-03-25');
  await c.button('getValue()');
  expect(c.log()).toContain('getValue 2024-03-25');
  await c.button('clear()');
  expect(value(c)).toBeNull();
});

test('A05-F24 form participation', async () => {
  const c = await open('DATE-A05-F24');
  expect(c.el.name).toBe('stay');
  expect(c.el.formFieldNaming).toBe('brackets');
  await c.button('Report validity');
  expect(c.log()).toContain('valid');
  await c.tap(c.day('2024-03-12'));
  await c.tap(c.day('2024-03-14'));
  expect(c.range()).toBe('2024-03-12..2024-03-14');
  c.el.formResetCallback();
  await c.el.updateComplete;
  expect(c.el.rangeValue?.start ?? null).toBeNull();
});
void header;
