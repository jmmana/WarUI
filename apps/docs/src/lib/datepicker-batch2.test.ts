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
test('A07-F05 milliseconds are shown with the step', async () => {
  const c = await open('DATE-A07-F05');
  expect(c.input()).toBe('10:04:05.250');
  expect(c.el.millisecondStep).toBe(50);
});

test('A07-F09 typed time is parsed on blur', async () => {
  const c = await open('DATE-A07-F09');
  await c.type('9:15 pm');
  expect(String(c.el.getValue())).toContain('21:15');
});

test('A07-F16 Now rounds to the step', async () => {
  const c = await open('DATE-A07-F16');
  c.$('[part=now-button]').click();
  await c.settle();
  expect(String(c.el.getValue())).toContain('09:05');
});

test('A07-F22 legend is shown', async () => {
  const c = await open('DATE-A07-F22');
  expect(c.all('[part=shortcuts]').length).toBe(1);
});

test('A04-F15 legend is shown for the day grid', async () => {
  const c = await open('DATE-A04-F15');
  expect(c.all('[part=shortcuts]').length).toBe(1);
});

test('A06-F23 drag selects a range', async () => {
  const c = await open('DATE-A06-F23');
  const d = (iso: string) => c.$(c.day(iso));
  d('2024-03-12').dispatchEvent(
    new PointerEvent('pointerdown', { bubbles: true }),
  );
  d('2024-03-14').dispatchEvent(
    new PointerEvent('pointerenter', { bubbles: true }),
  );
  d('2024-03-14').dispatchEvent(
    new PointerEvent('pointerup', { bubbles: true }),
  );
  await c.settle();
  expect(c.range()).toBe('2024-03-12..2024-03-14');
});

test('A04-F07 shows one week and steps by seven days', async () => {
  const c = await open('DATE-A04-F07');
  expect(c.all('[data-day]').length).toBe(7);
  const first = c.all('[data-day]')[0]!.getAttribute('data-day');
  await c.tap('[part=next]');
  expect(c.all('[data-day]').length).toBe(7);
  expect(c.all('[data-day]')[0]!.getAttribute('data-day')).not.toBe(first);
});

test('A06-F19 previous period is derived and marked', async () => {
  const c = await open('DATE-A06-F19');
  expect(c.el.comparisonRange).toEqual({
    start: '2024-03-04',
    end: '2024-03-10',
  });
  expect(c.all('[data-comparison]').length).toBe(7);
  c.el.rangeValue = { start: '2024-03-20', end: '2024-03-22' };
  await c.settle();
  expect(c.log()).toContain('2024-03-17');
});

test('A06-F20 previous year and custom modes', async () => {
  const c = await open('DATE-A06-F20');
  expect(c.el.comparisonRange).toEqual({
    start: '2023-03-11',
    end: '2023-03-17',
  });
  c.el.comparisonAlign = 'weekday';
  expect(c.el.comparisonRange?.start).toBe('2023-03-13');
  await c.button('custom');
  expect(c.el.comparisonRange).toEqual({
    start: '2024-03-01',
    end: '2024-03-03',
  });
});

test('A06-F21 overlap exposes the overlap part', async () => {
  const c = await open('DATE-A06-F21');
  const overlap = c.all('[part~=day-overlap]').map((e) => e.dataset.day);
  expect(overlap).toEqual(['2024-03-11']);
  expect(c.all('[part~=day-comparison-start]').length).toBe(1);
});

test('A06-F22 comparison text uses label and separator', async () => {
  const c = await open('DATE-A06-F22');
  expect(c.text('[part=comparison-text]')).toBe(
    'Versus 2024-03-04 to 2024-03-10',
  );
  c.el.comparisonInputLayout = 'hidden';
  await c.settle();
  expect(c.all('[part=comparison-text]').length).toBe(0);
});

test('A06-F25 rtl locale renders', async () => {
  const c = await open('DATE-A06-F25');
  expect(c.el.getAttribute('dir') ?? c.el.dir).toBe('rtl');
  expect(c.all('[data-day]').length).toBeGreaterThan(27);
});

test('A07-F25 setTime, getTime and invalid input', async () => {
  const c = await open('DATE-A07-F25');
  expect(c.el.getTime()).toBe('10:00:00');
  expect(c.el.setTime('14:45')).toBe(true);
  expect(c.el.getTime()).toBe('14:45:00');
  expect(c.el.setTime('99:00')).toBe(false);
  expect(c.el.getTime()).toBe('14:45:00');
  await c.settle();
  expect(c.log()).toContain('time-change');
  expect(c.el.focusColumn('minute')).toBe(true);
});
