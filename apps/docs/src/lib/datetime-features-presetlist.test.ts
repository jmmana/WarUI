import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { warmUpExample } from './warm-up-example.js';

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
warmUpExample(() => open(Object.keys(checks)[0]!));

const wait = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));

async function open(id: string) {
  const module = (await import(`../examples/date-time-picker/${id}.ts`)) as {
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

const picks =
  (id: string, expected: string): Check =>
  async (c) => {
    await c.preset(id);
    expect(c.range()).toBe(expected);
  };
const attr =
  (label: string, name: string, value: string): Check =>
  async (c) => {
    await c.button(label);
    expect(c.el.getAttribute(name)).toBe(value);
  };
const token =
  (name: string, value: string): Check =>
  (c) =>
    expect(c.el.style.getPropertyValue(name)).toBe(value);
const sheetOpens: Check = async (c) => {
  await c.show();
  expect(c.$('dialog [part=panel]')).toBeTruthy();
};
const header = (c: Ctx) => c.text('[role=columnheader]');

const old: Record<string, Check> = {
  'DATE-A09-F01': async (c) => {
    await c.preset('yesterday');
    expect(c.el.getValue()).toBe('2024-03-14');
  },
  'DATE-A09-F02': picks('last:30:day', '2024-02-15..2024-03-15'),
  'DATE-A09-F03': picks('previous:month', '2024-02-01..2024-02-29'),
  'DATE-A09-F04': picks('todate:quarter', '2024-01-01..2024-03-15'),
  'DATE-A09-F05': async (c) => {
    await c.button('footer');
    expect(c.$('[data-preset-layout=footer]')).toBeTruthy();
    await c.button('hidden');
    expect(c.$('[part=presets]')).toBeNull();
  },
  'DATE-A09-F06': (c) =>
    expect(c.$('[data-preset="last:7:day"]').getAttribute('aria-pressed')).toBe(
      'true',
    ),
  'DATE-A09-F07': picks('sprint', '2024-03-04..2024-03-15'),
  'DATE-A09-F08': async (c) => {
    await c.button('Next week');
    await c.preset('sofar');
    expect(c.range()).toBe('2024-03-01..2024-03-22');
  },
  'DATE-A09-F09': (c) =>
    expect(c.all('[part=preset-group]').map((g) => g.textContent)).toEqual([
      'Rolling',
      'Calendar',
    ]),
  'DATE-A09-F10': (c) => {
    expect(c.$('[data-preset="last:30:day"]').hasAttribute('disabled')).toBe(
      true,
    );
    expect(c.$('[data-preset="last:3:day"]').hasAttribute('disabled')).toBe(
      false,
    );
  },
  'DATE-A09-F11': async (c) => {
    await c.preset('last:7:day');
    expect(c.el.rangeValue?.start).toBeFalsy();
    await c.tap('[part=preset-apply]');
    expect(c.range()).toBe('2024-03-09..2024-03-15');
  },
  'DATE-A09-F12': async (c) => {
    c.$('[data-preset="last:7:day"]').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'm', bubbles: true }),
    );
    await c.settle();
    expect(c.range()).toBe('2024-02-15..2024-03-15');
  },
  'DATE-A09-F13': async (c) => {
    expect(c.text('[data-preset="this:week"]')).toBe('Esta semana');
    await c.preset('this:week');
    expect(c.range()).toBe('2024-03-11..2024-03-17');
  },
  'DATE-A09-F14': async (c) => {
    await c.preset('today');
    expect(c.el.rangeValue?.start).toBe('2024-03-15');
    await c.button('Tokyo');
    await c.preset('today');
    expect(c.el.rangeValue?.start).toBe('2024-03-16');
  },
  'DATE-A09-F15': picks('last:7:day', '2024-03-08..2024-03-14'),
  'DATE-A09-F16': picks('fiscal:year', '2023-07-01..2024-06-30'),
  'DATE-A09-F17': async (c) => {
    await c.preset('last:7:day');
    await c.button('Tomorrow arrives');
    expect(c.el.relativeValue).toBe('last:7:day');
    expect(c.range()).toBe('2024-03-10..2024-03-16');
  },
  'DATE-A09-F18': async (c) => {
    await c.preset('last:7:day');
    expect((c.el as unknown as { fake: { value: string } }).fake.value).toBe(
      'last:7:day',
    );
  },
  'DATE-A09-F19': async (c) => {
    expect(c.range()).toBe('2024-03-09..2024-03-15');
    await c.button('Next day');
    expect(c.range()).toBe('2024-03-10..2024-03-16');
  },
  'DATE-A09-F20': async (c) => {
    await c.button('Pin');
    await c.button('Next day');
    expect(c.range()).toBe('2024-03-09..2024-03-15');
  },
  'DATE-A09-F21': async (c) => {
    await c.tap('[part=preset-build]');
    expect(c.range()).toBe('2024-03-13..2024-03-15');
  },
  'DATE-A09-F22': (c) =>
    expect(c.text('[data-preset] small')).toBe('2024-03-09 – 2024-03-15'),
  'DATE-A09-F23': async (c) => {
    await c.preset('last:90:day');
    expect(c.el.rangeValue?.start).toBeFalsy();
    expect(c.log()).toContain('90 days refused');
  },
  'DATE-A09-F24': (c) =>
    expect(c.$('.panel[data-variant=mobile] [part=presets]')).toBeTruthy(),
  'DATE-A09-F25': async (c) => {
    expect(c.$('[part=calendar]')).toBeNull();
    await c.tap('[part=custom-range]');
    expect(c.$('[part=calendar]')).toBeTruthy();
  },
  'DATE-A09-F26': async (c) => {
    await c.button('Apply from code');
    expect(c.log()).toContain('active: last:14:day');
  },
  'DATE-A09-F27': async (c) => {
    await c.preset('last:30:day');
    expect(new URL(location.href).searchParams.get('period')).toBe(
      'last:30:day',
    );
  },
};

const checks: Record<string, Check> = {
  'DATE-A09-F01': old['DATE-A09-F01']!,
  'DATE-A09-F02': old['DATE-A09-F02']!,
  'DATE-A09-F03': old['DATE-A09-F07']!,
  'DATE-A09-F04': old['DATE-A09-F08']!,
  'DATE-A09-F05': old['DATE-A09-F17']!,
  'DATE-A09-F06': old['DATE-A09-F04']!,
  'DATE-A09-F07': old['DATE-A09-F05']!,
  'DATE-A09-F09': old['DATE-A09-F06']!,
  'DATE-A09-F12': old['DATE-A09-F12']!,
  'DATE-A09-F13': old['DATE-A09-F11']!,
  'DATE-A09-F14': old['DATE-A09-F23']!,
  'DATE-A09-F15': old['DATE-A09-F09']!,
  'DATE-A09-F16': old['DATE-A09-F13']!,
  'DATE-A09-F17': old['DATE-A09-F14']!,
  'DATE-A09-F18': old['DATE-A09-F16']!,
  'DATE-A09-F19': old['DATE-A09-F10']!,
  'DATE-A09-F20': old['DATE-A09-F19']!,
  'DATE-A09-F21': old['DATE-A09-F22']!,
  'DATE-A09-F22': old['DATE-A09-F24']!,
  'DATE-A09-F23': old['DATE-A09-F26']!,
};

test.each(Object.entries(checks))(
  '%s works in its example',
  async (id, check) => {
    await check(await open(id));
  },
);
