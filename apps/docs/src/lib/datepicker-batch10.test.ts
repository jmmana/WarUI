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
test('A10-F21 provider fills labels, cached, retry on failure', async () => {
  const c = await open('DATE-A10-F21');
  await new Promise((r) => setTimeout(r, 60));
  await c.settle();
  expect(c.$(c.day('2024-03-15')).getAttribute('data-label')).toBe('$65');
  expect(c.el.getVisibleRange()).toEqual({
    start: '2024-03-01',
    end: '2024-03-31',
  });
  expect(c.all('[part=cell-loading]').length).toBe(0);
  let calls = 0;
  c.el.cellDataProvider = () => {
    calls += 1;
    return Promise.reject(new Error('down'));
  };
  await c.tap('[part=next]');
  await new Promise((r) => setTimeout(r, 20));
  await c.settle();
  expect(calls).toBe(1);
  expect(c.all('[part=cell-retry]').length).toBe(1);
});

test('A11-F17 week-year hint only across the boundary', async () => {
  const c = await open('DATE-A11-F17');
  const hints = c.all('[part=week-year]').map((e) => e.textContent);
  expect(hints).toContain('2025');
  expect(hints.length).toBe(1);
  expect(c.el.getWeekInfo(new Date(Date.UTC(2024, 11, 30)))).toMatchObject({
    weekYear: 2025,
    week: 1,
  });
  c.el.showWeekYearHint = 'always';
  await c.settle();
  expect(c.all('[part=week-year]').length).toBeGreaterThan(3);
});
