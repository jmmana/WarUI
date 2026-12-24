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

const tapWith = async (
  p: Awaited<ReturnType<typeof open>>,
  iso: string,
  init: MouseEventInit = {},
) => {
  p.$(p.day(iso)).dispatchEvent(
    new MouseEvent('click', { bubbles: true, detail: 1, ...init }),
  );
  await p.settle();
};
const key = async (
  p: Awaited<ReturnType<typeof open>>,
  name: string,
  init: KeyboardEventInit,
) => {
  const cell = p.$('[data-cell][tabindex="0"]');
  cell.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, ...init }),
  );
  await p.settle();
};
const chosen = (p: Awaited<ReturnType<typeof open>>) =>
  p.el.getSelectedDates().join();

test('DATE-A05-F03: the selected day clears, in single and multiple', async () => {
  const p = await open('DATE-A05-F03');
  await p.tap(p.day('2024-03-15'));
  expect(p.el.getValue()).toBeNull();
  await p.button('Multiple selection');
  await p.tap(p.day('2024-03-12'));
  expect(chosen(p)).toBe('2024-03-15');
});

test('DATE-A05-F05: block refuses, replace-oldest drops the first pick', async () => {
  const p = await open('DATE-A05-F05');
  for (const d of ['20', '11', '15', '18']) await p.tap(p.day(`2024-03-${d}`));
  expect(chosen(p)).toBe('2024-03-11,2024-03-15,2024-03-20');
  expect(p.$(p.day('2024-03-18')).getAttribute('aria-disabled')).toBe('true');
  expect(p.log()).toContain('max-selections-reached');
  await p.button('Switch behaviour');
  await p.tap(p.day('2024-03-18'));
  expect(chosen(p)).toBe('2024-03-11,2024-03-15,2024-03-18');
  p.el.maxSelections = 1;
  await p.settle();
  expect(p.el.getSelectedDates()).toHaveLength(1);
});

test('DATE-A05-F06: sorted by default, pick order and epoch on request', async () => {
  const p = await open('DATE-A05-F06');
  expect(p.el.getSelectedValues()).toEqual([]);
  await p.tap(p.day('2024-03-20'));
  await p.tap(p.day('2024-03-11'));
  expect(p.el.getSelectedValues()).toEqual(['2024-03-11', '2024-03-20']);
  await p.button('Toggle pick order');
  expect(p.el.getSelectedValues()).toEqual(['2024-03-20', '2024-03-11']);
});

test('DATE-A05-F16: Shift-click fills the span and skips disabled days', async () => {
  const p = await open('DATE-A05-F16');
  await tapWith(p, '2024-03-10');
  await tapWith(p, '2024-03-14', { shiftKey: true });
  expect(chosen(p)).toBe('2024-03-10,2024-03-11,2024-03-13,2024-03-14');
});

test('DATE-A05-F17: Ctrl-click upgrades single only when allowed', async () => {
  const p = await open('DATE-A05-F17');
  p.el.modifierPlatform = 'other';
  await tapWith(p, '2024-03-18', { ctrlKey: true });
  expect(p.el.selection).not.toBe('multiple');
  await p.button('Allow upgrade');
  await tapWith(p, '2024-03-20', { ctrlKey: true });
  expect(p.el.selection).toBe('multiple');
  expect(chosen(p)).toBe('2024-03-18,2024-03-20');
  expect(p.log()).toContain('"reason":"modifier"');
});

test('DATE-A05-F18: keyboard modifiers extend, move and toggle', async () => {
  const p = await open('DATE-A05-F18');
  for (let i = 0; i < 3; i++) await key(p, 'ArrowRight', { shiftKey: true });
  expect(p.el.getSelectedDates()).toHaveLength(4);
  await key(p, 'ArrowDown', { ctrlKey: true });
  expect(p.el.getSelectedDates()).toHaveLength(4);
  await key(p, ' ', { ctrlKey: true });
  expect(p.el.getSelectedDates()).toHaveLength(5);
});

test('DATE-A05-F20: a vetoed change is not applied', async () => {
  const p = await open('DATE-A05-F20');
  await tapWith(p, '2024-03-16');
  expect(chosen(p)).toBe('');
  expect(p.log()).toContain('vetoed (pointer)');
  await tapWith(p, '2024-03-18');
  expect(chosen(p)).toBe('2024-03-18');
});

test('DATE-A20-F18: repeated entries or one joined value', async () => {
  const p = await open('DATE-A20-F18');
  const sent = () =>
    (p.el as unknown as { fake: { value: FormData | string } }).fake.value;
  expect((sent() as FormData).getAll('date')).toEqual([
    '2024-03-12',
    '2024-03-15',
    '2024-03-20',
  ]);
  await p.button('Toggle joined');
  await p.tap(p.day('2024-03-20'));
  expect(sent()).toBe('2024-03-12,2024-03-15');
});
