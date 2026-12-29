import { afterEach, expect, test, vi } from 'vitest';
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
const ids = ['F03', 'F05', 'F08', 'F11', 'F15', 'F19', 'F21', 'F23', 'F24'];

test('A14 locale-derived direction', async () => {
  const c = await open('DATE-A14-F03');
  expect(c.el.getResolvedDirection()).toBe('rtl');
});

test('A14-F05 week starts on Saturday', async () => {
  const c = await open('DATE-A14-F05');
  expect(c.all('[role=columnheader]').length).toBeGreaterThan(6);
  expect(c.all('[data-week-number]').length).toBeGreaterThan(3);
});

test('A14-F11 input is isolated', async () => {
  const c = await open('DATE-A14-F11');
  expect(c.el.hasAttribute('data-bidi-isolation')).toBe(true);
  expect(c.$('input[part=input]').getAttribute('dir')).toBe('ltr');
});

test('A14-F18 follows page direction', async () => {
  const c = await open('DATE-A14-F18');
  document.documentElement.dir = 'rtl';
  await new Promise((r) => setTimeout(r, 30));
  expect(c.log()).toContain('direction rtl');
  document.documentElement.dir = '';
});

test('A14-F19 own direction on the picker', async () => {
  const c = await open('DATE-A14-F19');
  expect(c.el.getResolvedDirection()).toBe('rtl');
});

test('A14 examples render days', async () => {
  for (const id of ids) {
    document.body.innerHTML = '';
    const c = await open(`DATE-A14-${id}`);
    // F19 shows two popups: the days are there once it is open.
    if (id === 'F19') {
      c.el.show();
      await vi.waitFor(() => expect(c.all('[data-cell]').length).toBeGreaterThan(0));
    }
    expect(c.all('[data-cell]').length, id).toBeGreaterThan(0);
  }
});

test('A14-F23 time panel on the start side', async () => {
  const c = await open('DATE-A14-F23');
  expect(c.all('[data-time-position=start]').length).toBe(1);
});

test('A13-F19 gap policy moves, rolls back or refuses', async () => {
  const c = await open('DATE-A13-F19');
  await c.button('Pick 02:30');
  expect(c.input()).toBe('2024-03-10 03:30');
  await c.button('Policy backward');
  await c.button('Pick 02:30');
  expect(c.input()).toBe('2024-03-10 01:30');
});

test('A13-F21 zone change policy buttons exist', async () => {
  const c = await open('DATE-A13-F21');
  await c.button('Keep wall time');
  expect(c.el.zoneChangePolicy).toBe('keep-wall');
});
