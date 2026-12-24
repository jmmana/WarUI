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

const own = async (p: Awaited<ReturnType<typeof open>>, label: string) => {
  const found = [...p.el.querySelectorAll('button')].find(
    (b) => b.textContent === label,
  )!;
  found.click();
  await p.settle();
  return found;
};
const content = (p: Awaited<ReturnType<typeof open>>, slot: string) =>
  p.el.querySelector(`[slot=${slot}]`)!.textContent;

test('DATE-A10-F17: header follows navigation and selection', async () => {
  const p = await open('DATE-A10-F17');
  expect(content(p, 'header')).toContain('2024-03');
  await p.tap('[part=next]');
  expect(content(p, 'header')).toContain('2024-04');
  await p.tap(p.day('2024-04-09'));
  expect(content(p, 'header')).toContain('2024-04-09');
});

test('DATE-A10-F18: own controls respect the bounds', async () => {
  const p = await open('DATE-A10-F18');
  await own(p, 'January');
  const back = await own(p, 'Earlier');
  expect(back.disabled).toBe(true);
  await own(p, 'Later');
  expect(back.disabled).toBe(false);
});

test('DATE-A10-F19: setValue refuses disabled days', async () => {
  const p = await open('DATE-A10-F19');
  await own(p, 'March 18');
  expect(p.el.getValue()).toBe('2024-03-18');
  await own(p, 'March 20');
  expect(p.el.getValue()).toBe('2024-03-18');
  expect(p.log()).toContain('refused');
});

test('DATE-A22-F17: both overrides work together', async () => {
  const p = await open('DATE-A22-F17');
  await own(p, 'Forward');
  expect(content(p, 'header')).toContain('2024-04');
});
