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

test('A13-F13 registers and validates a custom adapter', async () => {
  const t = await open('DATE-A13-F13');
  expect(t.el.calendar).toBe('fiscal-445');
  expect(t.text('[part=title], .title, header')).toMatch(/FY2024/);
  await t.button('Run conformance check');
  expect(t.log()).toContain('adapter passes');
  await t.button('Use gregory');
  expect(t.text('[part=title], .title, header')).toMatch(/March 2024/);
});

test('A13-F24 disables a skipped day and reports start of day', async () => {
  const t = await open('DATE-A13-F24');
  expect(
    t.$(t.day('2011-12-30')).matches('[aria-disabled=true],[disabled]'),
  ).toBe(true);
  await t.button('Pacific/Apia 2011-12-30');
  expect(t.log()).toContain('skipped day');
  await t.button('America/Santiago 2024-09-08');
  expect(t.log()).toContain('starts 01:00 (midnight skipped)');
});

test('A13-F25 counts days and hours across a DST change', async () => {
  const t = await open('DATE-A13-F25');
  await t.button('Report length');
  expect(t.log()).toContain('2 days, 47 hours');
  await t.button('Fall back range');
  expect(t.log()).toContain('2 days, 49 hours');
});

test('A13-F26 compares server and client renders', async () => {
  const t = await open('DATE-A13-F26');
  await t.button('Explicit zone');
  expect(t.log()).toContain('match, no hydration mismatch');
  await t.button('Implicit runtime zone');
  expect(t.log()).toContain('MISMATCH');
});

test('A20-F24 React controller tracks touched and dirty', async () => {
  const t = await open('DATE-A20-F24');
  await t.button('field.onChange(2024-04-01)');
  await t.button('field.onBlur()');
  expect(t.log()).toContain('"isTouched":true');
  expect(t.log()).toContain('"isDirty":true');
});

test('A20-F25 Angular accessor writes, disables and validates', async () => {
  const t = await open('DATE-A20-F25');
  await t.button('writeValue(2024-06-01)');
  expect(t.log()).toContain('validate null');
  await t.button('setDisabledState(true)');
  expect(t.el.disabled).toBe(true);
});

test('A20-F26 Vue field reports meta and resets', async () => {
  const t = await open('DATE-A20-F26');
  await t.button('handleChange(2024-07-04)');
  expect(t.log()).toContain('"dirty":true');
  await t.button('resetField()');
  expect(t.log()).toContain('"dirty":false');
});

test('A21-F26 logs one sequence under every framework name', async () => {
  const t = await open('DATE-A21-F26');
  await t.button('Run scenario');
  const text = t.log()!;
  expect(text).toContain('react: onViewChange -> onValueChange');
  expect(text).toContain('vue: on:war-view-change -> on:war-value-change');
  expect(text).toContain('angular: viewChange -> valueChange');
});
