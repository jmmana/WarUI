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

async function open(id: string, values: Parameters<Example['render']>[1] = {}) {
  const module = (await import(`../examples/date-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await module.default.render(target, values);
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
const weekend = (c: Ctx, iso: string) =>
  c.$(c.day(iso)).hasAttribute('data-weekend');
const title = (c: Ctx) => c.text('[part=title]');

test('A11-F06/F07 weekends', async () => {
  let c = await open('DATE-A11-F06');
  await c.button('he-IL');
  expect(weekend(c, '2024-03-15')).toBe(true);
  expect(weekend(c, '2024-03-17')).toBe(false);
  await c.button('en-US');
  expect(weekend(c, '2024-03-17')).toBe(true);
  c = await open('DATE-A11-F07');
  await c.button('Toggle weekends');
  expect(weekend(c, '2024-03-16')).toBe(false);
});

test('A11-F10 minimal days', async () => {
  const c = await open('DATE-A11-F10');
  const numbers = () =>
    c
      .all('.week-number')
      .map((n) => n.textContent!.trim())
      .join();
  const four = numbers();
  await c.button('1 day(s)');
  expect(numbers()).not.toBe(four);
});

test('A11-F14 week value', async () => {
  const c = await open('DATE-A11-F14');
  await c.tap(c.day('2024-03-20'));
  expect(c.log()).toContain('value-change');
});

test('A11-F19 fiscal quarters', async () => {
  const c = await open('DATE-A11-F19');
  const cells = () =>
    c
      .all('[data-cell]')
      .map((n) => n.textContent)
      .join();
  const april = cells() + title(c);
  await c.button('Start in January');
  expect(cells() + title(c)).not.toBe(april);
});

test('A11-F23 runtime changes', async () => {
  const c = await open('DATE-A11-F23');
  await c.button('Start Monday');
  const first = c.all('[data-day]')[0]!.getAttribute('data-day')!;
  expect(new Date(first).getUTCDay()).toBe(1);
  await c.button('Show week numbers');
  expect(c.all('.week-number').length).toBeGreaterThan(0);
  expect(c.el.getValue()).toBe('2024-03-15');
});

test('A16-F04/F06/F07/F08 grid semantics', async () => {
  let c = await open('DATE-A16-F04');
  expect(c.all('[role=grid]').length).toBe(1);
  expect(c.all('[role=columnheader][aria-label]').length).toBe(7);
  c = await open('DATE-A16-F06');
  expect(c.all('[data-cell][tabindex="0"]').length).toBe(1);
  c = await open('DATE-A16-F07');
  expect(c.$(c.day('2024-03-15')).getAttribute('aria-selected')).toBe('true');
  expect(c.$(c.day('2024-03-21')).getAttribute('aria-current')).toBe('date');
  c = await open('DATE-A16-F08');
  expect(c.$(c.day('2024-03-08')).getAttribute('aria-disabled')).toBe('true');
});

test('A16-F09/F11 focus and escape', async () => {
  let c = await open('DATE-A16-F09', { defaultValue: '2024-03-15' });
  await c.button('Open');
  expect(c.root.activeElement?.getAttribute('data-day')).toBe('2024-03-15');
  document.body.innerHTML = '';
  // With no value the focus goes to today.
  c = await open('DATE-A16-F09');
  await c.button('Open');
  expect(c.root.activeElement?.getAttribute('data-day')).toBe('2024-03-21');
  c = await open('DATE-A16-F11');
  await c.button('Open from this button');
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await press(c, 'Escape');
  expect(c.el.open).toBe(false);
});

test('A16-F12/F13/F19 live, alert and names', async () => {
  let c = await open('DATE-A16-F12');
  expect(c.$('[part=title]').getAttribute('aria-live')).toBe('polite');
  await c.tap('[part=next]');
  expect(title(c)).toContain('April');
  c = await open('DATE-A16-F13', { errorMessage: 'Pick a later date.' });
  // The test DOM does not validate forms: put the picker in the state a submit leaves.
  c.el.invalid = true;
  await c.settle();
  const error = c.$('[part=error]');
  expect(error.getAttribute('role')).toBe('alert');
  expect(c.$('input[part=input]').getAttribute('aria-describedby')).toContain(
    error.id,
  );
  c = await open('DATE-A16-F19');
  await c.button('custom labels');
  expect(c.$('[part=next]').getAttribute('aria-label')).toBe(
    'Go forward a month',
  );
});

test('A16-F20/F22/F24 views, inline and locale', async () => {
  let c = await open('DATE-A16-F20');
  expect(c.all('[role=grid] [role=gridcell]').length).toBe(12);
  c = await open('DATE-A16-F22');
  expect(c.root.querySelector('[role=dialog]')).toBeNull();
  c = await open('DATE-A16-F24');
  expect(c.$('[part=next]').getAttribute('aria-label')).not.toMatch(/^Next/);
});

test('A06-F03/F12/F16 ranges', async () => {
  let c = await open('DATE-A06-F03');
  expect(c.all('input').length).toBe(2);
  c = await open('DATE-A06-F12');
  const end = c
    .all('button')
    .find((b) => b.textContent!.trim().startsWith('End'))!;
  end.click();
  await c.settle();
  await c.tap(c.day('2024-03-20'));
  expect(c.range()).toBe('2024-03-11..2024-03-20');
  c = await open('DATE-A06-F16');
  expect(c.all('[role=grid]').length).toBe(2);
});
