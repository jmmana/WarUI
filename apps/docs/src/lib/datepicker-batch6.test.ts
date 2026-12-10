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
test('A19-F03 focus and blur', async () => {
  const c = await open('DATE-A19-F03');
  expect(c.el.style.getPropertyValue('--war-dtp-focus-width')).toBe('3px');
});

test('A19-F04 hover is reported', async () => {
  const c = await open('DATE-A19-F04');
  c.$(c.day('2024-03-12')).dispatchEvent(new MouseEvent('mouseenter'));
  await c.settle();
  expect(c.log()).toContain('hover 2024-03-12');
});

test('A19-F10 status is announced', async () => {
  const c = await open('DATE-A19-F10');
  await c.settle();
  expect(c.text('[part=live]')).toContain('Only 2 rooms left.');
});

test('A19-F19 footer actions emit', async () => {
  const c = await open('DATE-A19-F19');
  await c.tap('[data-action=flexible]');
  expect(c.log()).toContain('action flexible');
});

test('A19-F21 dismiss discards or commits', async () => {
  const c = await open('DATE-A19-F21');
  await c.show();
  await c.tap(c.day('2024-03-20'));
  c.el.hide();
  await c.settle();
  expect(c.el.getValue()).toBe('2024-03-15');
  await c.button('Dismiss commits');
  await c.show();
  await c.tap(c.day('2024-03-20'));
  c.el.hide();
  await c.settle();
  expect(c.el.getValue()).toBe('2024-03-20');
});

test('A19-F22 pending indicator', async () => {
  const c = await open('DATE-A19-F22');
  expect(c.all('[part=pending-indicator]').length).toBe(0);
  await c.tap(c.day('2024-03-20'));
  expect(c.text('[part=pending-indicator]')).toBe('Not saved yet');
  await c.tap('[part=confirm]');
  expect(c.all('[part=pending-indicator]').length).toBe(0);
});

test('A19-F23 combined states', async () => {
  const c = await open('DATE-A19-F23');
  expect(c.all('[part=loading]').length).toBe(1);
  expect(c.$('[part=status]').dataset.status).toBe('error');
});
