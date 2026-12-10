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
test('A11-F05 custom weekend days are disabled', async () => {
  const c = await open('DATE-A11-F05');
  const fri = c.$(c.day('2024-03-15'));
  expect(fri.getAttribute('aria-disabled')).toBe('true');
  expect(fri.hasAttribute('data-weekend')).toBe(true);
  expect(c.$(c.day('2024-03-18')).getAttribute('aria-disabled')).toBeNull();
});

test('A11-F24 getWeekInfo', async () => {
  const c = await open('DATE-A11-F24');
  expect(c.el.getWeekInfo()).toMatchObject({ firstDay: 1, weekend: [6, 0] });
});

test('A10-F04 holidays are marked and named', async () => {
  const c = await open('DATE-A10-F04');
  const d = c.$(c.day('2024-03-20'));
  expect(d.hasAttribute('data-holiday')).toBe(true);
  expect(d.getAttribute('aria-label')).toContain('Spring equinox');
});

test('A10-F09/F10 labels under days', async () => {
  const c = await open('DATE-A10-F09');
  expect(c.$(c.day('2024-03-15')).getAttribute('data-label')).toBe('$40');
  expect(c.$(c.day('2024-03-14')).getAttribute('data-label')).toBe('sold out');
  document.body.innerHTML = '';
  const d = await open('DATE-A10-F10');
  expect(d.$(d.day('2024-03-14')).getAttribute('aria-disabled')).toBe('true');
});

test('A10-F11 heatmap steps', async () => {
  const c = await open('DATE-A10-F11');
  expect(c.$(c.day('2024-03-04')).getAttribute('data-heat')).toBe('1');
  expect(c.$(c.day('2024-03-08')).getAttribute('data-heat')).toBe('5');
});

test('A19 status, loading, adornments', async () => {
  let c = await open('DATE-A19-F08');
  expect(c.text('[part=status]')).toContain('Fewer than 3');
  document.body.innerHTML = '';
  c = await open('DATE-A19-F09');
  expect(c.$('[part=status]').dataset.status).toBe('success');
  document.body.innerHTML = '';
  c = await open('DATE-A19-F11');
  expect(c.all('[part=loading]').length).toBe(1);
  await c.button('Stop');
  expect(c.all('[part=loading]').length).toBe(0);
  document.body.innerHTML = '';
  c = await open('DATE-A19-F12');
  expect(c.text('[part=prefix]')).toBe('From');
  document.body.innerHTML = '';
  c = await open('DATE-A19-F13');
  expect(c.text('[part=suffix]')).toBe('UTC');
});

test('A19-F15 clear asks first', async () => {
  const c = await open('DATE-A19-F15');
  await c.tap('[part=clear]');
  expect(c.all('[part=clear-confirm]').length).toBe(1);
  expect(c.el.getValue()).toBe('2024-03-15');
  await c.tap('[part=clear-confirm-no]');
  expect(c.el.getValue()).toBe('2024-03-15');
  await c.tap('[part=clear]');
  await c.tap('[part=clear-confirm-yes]');
  expect(c.el.getValue()).toBeNull();
});
