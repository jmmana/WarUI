import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { timeCellDemos } from './datepicker-demos-time-cells.js';
import { featureExample } from './datetime-feature.js';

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

// Shown with war-date-time-picker only, so war-date-picker has no example for them yet.
const demoOnly = ['DATE-A07-F12', 'DATE-A07-F19', 'DATE-A07-F20'];

async function open(id: string) {
  const module = demoOnly.includes(id)
    ? { default: featureExample(id, timeCellDemos[id]!) }
    : ((await import(`../examples/date-picker/${id}.ts`)) as {
        default: Example;
      });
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
const hours = (c: Ctx) =>
  c.all('[aria-label=Hours] button') as HTMLButtonElement[];
const minutes = (c: Ctx) =>
  c.all('[aria-label=Minutes] button') as HTMLButtonElement[];
const off = (b: HTMLElement) =>
  (b as HTMLButtonElement).disabled ||
  b.getAttribute('aria-disabled') === 'true';
const labels = (bs: HTMLElement[]) => bs.map((b) => b.textContent!.trim());

test('A07-F01 time only', async () => {
  const c = await open('DATE-A07-F01');
  expect(c.all('[data-day]').length).toBe(0);
  expect(hours(c).length).toBe(24);
  expect(c.input()).toBe('10:30');
});

test('A07-F02 date and time', async () => {
  const c = await open('DATE-A07-F02');
  expect(c.all('[data-day]').length).toBeGreaterThan(27);
  expect(hours(c).length).toBe(24);
  expect(c.input()).toBe('2024-03-15 10:00');
});

test('A07-F03 12-hour', async () => {
  const c = await open('DATE-A07-F03');
  expect(hours(c).length).toBe(12);
  expect(c.root.textContent).toMatch(/AM/);
});

test('A07-F04 seconds', async () => {
  const c = await open('DATE-A07-F04');
  expect(c.all('[aria-label=Seconds] button').length).toBe(60);
});

test('A07-F06 step', async () => {
  const c = await open('DATE-A07-F06');
  expect(labels(minutes(c))).toEqual(['00', '30']);
});

test('A07-F13 daily bounds', async () => {
  const c = await open('DATE-A07-F13');
  expect(off(hours(c)[8]!)).toBe(true);
  expect(off(hours(c)[9]!)).toBe(false);
  expect(off(hours(c)[18]!)).toBe(true);
});

test('A07-F14 date-aware minimum', async () => {
  const c = await open('DATE-A07-F14');
  expect(off(hours(c)[9]!)).toBe(true);
  expect(off(c.$(c.day('2024-03-14')))).toBe(true);
});

test('A07-F15 disabled slots', async () => {
  const c = await open('DATE-A07-F15');
  expect(off(hours(c)[12]!)).toBe(true);
  expect(off(hours(c)[13]!)).toBe(true);
  expect(off(hours(c)[11]!)).toBe(false);
});

test('A07-F17 time kept on date change', async () => {
  const c = await open('DATE-A07-F17');
  await c.tap(c.day('2024-03-20'));
  expect(String(value(c))).toBe('2024-03-20T10:00:00.000');
});

test('A07-F18 default time', async () => {
  const c = await open('DATE-A07-F18');
  await c.tap(c.day('2024-03-20'));
  expect(String(value(c))).toBe('2024-03-20T09:30:00.000');
});

test('A10-F03 weekend marker', async () => {
  const c = await open('DATE-A10-F03');
  expect(c.$(c.day('2024-03-16')).hasAttribute('data-weekend')).toBe(true);
  expect(c.$(c.day('2024-03-18')).hasAttribute('data-weekend')).toBe(false);
});

test('A10-F05 dayStyle callback', async () => {
  const c = await open('DATE-A10-F05');
  const ten = c.$(c.day('2024-03-10'));
  expect(ten.getAttribute('part')).toContain('special');
  expect(ten.getAttribute('style')).toContain('700');
  expect(c.$(c.day('2024-03-11')).getAttribute('part')).not.toContain(
    'special',
  );
});

test('A10-F13 adjacent days', async () => {
  const c = await open('DATE-A10-F13');
  expect(c.all('[data-outside-month]').length).toBeGreaterThan(0);
  await c.button('Hide adjacent days');
  expect(
    c
      .all('[data-outside-month]:not([hidden])')
      .filter((b) => b.textContent!.trim() !== '').length,
  ).toBe(0);
});

test('A10-F14 select adjacent day', async () => {
  const c = await open('DATE-A10-F14');
  const next = c.all('[data-outside-month]').pop()!;
  next.click();
  await c.settle();
  expect(String(value(c))).toMatch(/^2024-04-/);
  expect(c.text('[part=title]')).toContain('April');
});

test('A10-F12 disabled reason', async () => {
  const c = await open('DATE-A10-F12');
  const cell = c.$(c.day('2024-03-08'));
  expect(off(cell)).toBe(true);
  expect(cell.getAttribute('aria-label')).toBeTruthy();
});

test('the clock dial picks an hour on either ring and then the minutes', async () => {
  const { el, all, text, log } = await open('DATE-A07-F12');
  // The marks are SVG: they have no click().
  const tap = async (s: string) => {
    all(s)[0]!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
  };
  const marks = () => all('.mark').map((mark) => mark.dataset.value);
  expect(marks()).toHaveLength(24);
  await tap('.mark[data-value="15"]');
  expect(text('[part=clock-hour]')).toBe('15');
  expect(log()).toContain(
    'clock-view-change {"view":"minute","previousView":"hour"}',
  );
  await tap('.mark[data-value="25"]');
  expect(String(el.getValue())).toContain('15:25');
});

test('a time range on one day keeps the end after the start', async () => {
  const { el, all, $, text, log } = await open('DATE-A07-F19');
  expect(($('[part=input]') as HTMLInputElement).value).toBe('09:00 – 17:30');
  const select = (edge: string, unit: string) =>
    all(`select[data-time=${edge}][data-unit=${unit}]`)[0] as HTMLSelectElement;
  const off = (edge: string, unit: string) =>
    [...select(edge, unit).options]
      .filter((o) => o.disabled)
      .map((o) => o.value);
  expect(off('end', 'hour')).toContain('08');
  expect(off('end', 'hour')).not.toContain('10');
  el.setRangeTimeValue('start', '18:00');
  await el.updateComplete;
  expect(($('[part=input]') as HTMLInputElement).value).toBe('18:00 – 18:30');
  expect(text('[part=duration]')).toBe('30m');
  expect(log()).toContain('"minutes":30');
});

test('each end of a date-time range has its own tab and time', async () => {
  const { el, all, tap, day, log } = await open('DATE-A07-F20');
  await tap(day('2024-03-18'));
  await tap(day('2024-03-20'));
  el.activeEnd = 'start';
  el.requestUpdate();
  await el.updateComplete;
  const fields = () => all('[part=time-field]');
  expect(fields()).toHaveLength(1);
  await tap('#range-tab-end');
  expect(all('#range-tab-end')[0]!.getAttribute('aria-selected')).toBe('true');
  expect(all('[role=tabpanel]')[0]!.getAttribute('aria-labelledby')).toBe(
    'range-tab-end',
  );
  expect(log()).toContain('range-endpoint-change {"endpoint":"end"}');
  expect(el.getRangeDateTimes()).toEqual({
    start: '2024-03-18T10:00',
    end: '2024-03-20T18:00',
  });
});
