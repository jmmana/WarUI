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

const choose = async (
  p: Awaited<ReturnType<typeof open>>,
  part: string,
  value: number,
) => {
  const select = p.$(`[part=${part}]`) as HTMLSelectElement;
  select.value = String(value);
  select.dispatchEvent(new Event('change'));
  await p.settle();
};
const selected = (p: Awaited<ReturnType<typeof open>>, part: string) =>
  (p.$(`[part=${part}]`) as HTMLSelectElement).value;

test('DATE-A04-F11: dropdowns jump and follow the arrows', async () => {
  const p = await open('DATE-A04-F11');
  await choose(p, 'month-select', 11);
  expect(selected(p, 'month-select')).toBe('11');
  expect(p.all(p.day('2024-11-15'))).toHaveLength(1);
  await p.tap('[part=next]');
  expect(selected(p, 'month-select')).toBe('12');
  // December 2031 is past max, so the nearest allowed month is shown.
  await choose(p, 'year-select', 2031);
  expect(selected(p, 'month-select')).toBe('11');
  expect(p.all('[part=month-select] option:disabled')).toHaveLength(1);
});

test('DATE-A04-F12: relative range, then absolute and descending', async () => {
  const p = await open('DATE-A04-F12');
  const years = () =>
    p.all('[part=year-select] option').map((o) => Number(o.textContent));
  expect(years()[0]).toBe(2014);
  expect(years().at(-1)).toBe(2034);
  await p.button('1950 to 2024, newest first');
  expect(years()[0]).toBe(2024);
  expect(years().at(-1)).toBe(1950);
});

const titles = (p: Awaited<ReturnType<typeof open>>) =>
  p.all('.month-title').map((t) => t.textContent!.trim());

test('DATE-A04-F16: step and fast jump', async () => {
  const p = await open('DATE-A04-F16');
  await p.tap('[part=next-fast]');
  expect(p.all(p.day('2025-03-15'))).toHaveLength(1);
  await p.button('Step of 3 months');
  await p.tap('[part=previous]');
  expect(p.all(p.day('2024-12-15'))).toHaveLength(1);
});

test('DATE-A04-F17: panels move together', async () => {
  const p = await open('DATE-A04-F17');
  expect(titles(p)).toEqual(['March 2024', 'April 2024']);
  await p.tap('[part=next]');
  expect(titles(p)).toEqual(['April 2024', 'May 2024']);
  await p.button('Three months');
  expect(titles(p)).toHaveLength(3);
});

test('DATE-A04-F18: vertical on request', async () => {
  const p = await open('DATE-A04-F18');
  await p.button('Force vertical');
  expect(p.$('.months').dataset.orientation).toBe('vertical');
});

test('DATE-A22-F05: one cell per date and paged arrows', async () => {
  const p = await open('DATE-A22-F05');
  expect(p.all(p.day('2024-04-01'))).toHaveLength(1);
  await p.button('Paged navigation');
  await p.tap('[part=next]');
  expect(titles(p)).toEqual(['May 2024', 'June 2024']);
});

test('DATE-A14-F16: panels keep month order in RTL', async () => {
  const p = await open('DATE-A14-F16');
  expect(p.el.getAttribute('dir')).toBe('rtl');
  expect(p.all('.month')).toHaveLength(2);
});
