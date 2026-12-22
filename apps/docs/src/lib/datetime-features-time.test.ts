import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { warmUpExample } from './warm-up-example.js';

// happy-dom has no form-associated elements, so the platform side is stood in for here;
// real submit and reset are checked in a browser.
const fakes = new WeakMap<HTMLElement, Fake>();
interface Fake {
  value: unknown;
  flags: Record<string, boolean>;
  validationMessage: string;
}
HTMLElement.prototype.attachInternals = function (this: HTMLElement) {
  const fake = {
    value: null as unknown,
    flags: {} as Record<string, boolean>,
    validationMessage: '',
    willValidate: true,
    setFormValue(value: unknown) {
      fake.value = value;
    },
    setValidity: (flags: Record<string, boolean>, message = '') => {
      fake.flags = flags;
      fake.validationMessage = message;
    },
    get validity() {
      const flags = fake.flags;
      return { ...flags, valid: !Object.values(flags).some(Boolean) };
    },
    checkValidity: () => {
      const valid = fake.validity.valid;
      if (!valid) this.dispatchEvent(new Event('invalid'));
      return valid;
    },
    reportValidity: () => fake.checkValidity(),
  };
  fakes.set(this, fake);
  return fake as unknown as ElementInternals;
};

afterEach(() => {
  document.body.innerHTML = '';
});
warmUpExample(() => open(Object.keys(checks)[0]!));

const wait = (ms = 60) => new Promise((resolve) => setTimeout(resolve, ms));

async function open(id: string) {
  const module = (await import(`../examples/date-time-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await module.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  const root = el.shadowRoot!;
  const $ = <T extends Element = HTMLElement>(s: string) =>
    root.querySelector<T>(s)!;
  const day = (iso: string) => $<HTMLButtonElement>(`[data-day="${iso}"]`);
  const settle = async () => {
    await el.updateComplete;
    await el.updateComplete;
  };
  const click = async (...days: string[]) => {
    for (const iso of days) {
      day(iso).click();
      await settle();
    }
  };
  const focused = () => $('[data-cell][tabindex="0"]').getAttribute('data-day');
  const key = async (name: string, init: KeyboardEventInit = {}) => {
    $('[data-cell][tabindex="0"]').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: name,
        bubbles: true,
        composed: true,
        cancelable: true,
        ...init,
      }),
    );
    await settle();
  };
  const type = async (text: string) => {
    const input = $<HTMLInputElement>('input[part=input]');
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new FocusEvent('blur'));
    await settle();
  };
  const button = async (label: string) => {
    if (label === 'Reset') el.formResetCallback();
    else
      [...target.querySelectorAll<HTMLElement>('war-button')]
        .find((b) => b.textContent === label)!
        .click();
    await settle();
  };
  const sent = async () => {
    const ok = el.checkValidity();
    await settle();
    if (!ok) return '';
    const data = new FormData();
    const value = fakes.get(el)!.value;
    if (value !== null) data.set('date', value as string);
    const event = Object.assign(new Event('formdata'), { formData: data });
    target.querySelector('form')!.dispatchEvent(event);
    return `sent: ${[...data].map(([k, v]) => `${k}=${String(v)}`).join('&')}`;
  };
  const log = () =>
    target.querySelector('[aria-label="Event log"]')!.textContent;
  return {
    target,
    el,
    $,
    day,
    click,
    focused,
    key,
    type,
    button,
    sent,
    log,
    settle,
  };
}
type Ctx = Awaited<ReturnType<typeof open>>;

const items = (c: Ctx, label: string) =>
  [
    ...c.el.shadowRoot!.querySelectorAll<HTMLElement>(
      `[aria-label="${label}"] [role=option]`,
    ),
  ].map((b) => b.textContent!.trim());
const flag = (c: Ctx, label: string, index: number) =>
  c.el.shadowRoot!.querySelectorAll<HTMLButtonElement>(
    `[aria-label="${label}"] [role=option]`,
  )[index]!;
const part = (c: Ctx, name: string) =>
  c.el.shadowRoot!.querySelector<HTMLElement>(`[part=${name}]`);
const parts = (c: Ctx, name: string) =>
  c.el.shadowRoot!.querySelectorAll<HTMLElement>(`[part=${name}]`);
const chipDays = (c: Ctx) => [...parts(c, 'chip')].map((x) => x.dataset.day);

const checks: Record<string, (c: Ctx) => void | Promise<void>> = {
  'DATE-A06-F01': (c) => {
    expect(items(c, 'Hours')).toHaveLength(24);
    expect(items(c, 'Minutes')).toHaveLength(60);
  },
  'DATE-A06-F02': async (c) => {
    expect(items(c, 'Seconds')).toHaveLength(60);
    expect(items(c, 'Milliseconds')).toHaveLength(0);
    await c.button('Show milliseconds');
    expect(items(c, 'Milliseconds')).toEqual(['000', '250', '500', '750']);
    await c.button('Hide milliseconds');
    expect(items(c, 'Milliseconds')).toHaveLength(0);
  },
  'DATE-A06-F03': async (c) => {
    expect(items(c, 'Hours')[0]).toBe('12');
    expect(items(c, 'Period')).toHaveLength(2);
    await c.button('h23');
    expect(items(c, 'Period')).toHaveLength(0);
    expect(items(c, 'Hours')).toHaveLength(24);
  },
  'DATE-A06-F04': async (c) => {
    expect(items(c, 'Minutes')).toEqual(['00', '15', '30', '45']);
    await c.button('Hours every 3');
    expect(items(c, 'Hours')).toHaveLength(8);
    await c.button('Minutes every 30');
    expect(items(c, 'Minutes')).toEqual(['00', '30']);
  },
  'DATE-A06-F05': async (c) => {
    part(c, 'now-button')!.click();
    await c.settle();
    expect(String(c.el.getValue())).toContain('09:05');
    await c.button('ceil');
    part(c, 'now-button')!.click();
    await c.settle();
    expect(String(c.el.getValue())).toContain('09:10');
    await c.button('No rounding');
    part(c, 'now-button')!.click();
    await c.settle();
    expect(String(c.el.getValue())).toContain('09:07');
  },
  'DATE-A06-F06': async (c) => {
    expect(c.el.inputMode).toBe('segments');
    expect(c.el.shadowRoot!.querySelectorAll('[part=segment]').length).toBe(3);
  },
  'DATE-A06-F08': async (c) => {
    const slots = () =>
      [...c.el.shadowRoot!.querySelectorAll<HTMLElement>('[data-slot]')].map(
        (s) => s.dataset.slot,
      );
    expect(slots()).toHaveLength(9);
    expect(c.$('[data-slot="08:00"]').textContent).toContain('2 h');
    await c.button('Every 60 minutes');
    expect(slots()).toEqual(['08:00', '09:00', '10:00', '11:00', '12:00']);
    await c.button('Hide durations');
    expect(c.$('[data-slot="08:00"]').textContent).not.toContain('2 h');
  },
  'DATE-A06-F11': (c) => {
    expect(flag(c, 'Hours', 8).disabled).toBe(true);
    expect(flag(c, 'Hours', 9).disabled).toBe(false);
    expect(flag(c, 'Hours', 18).disabled).toBe(true);
  },
  'DATE-A06-F12': (c) => {
    expect(flag(c, 'Hours', 12).disabled).toBe(true);
    expect(flag(c, 'Minutes', 1).disabled).toBe(true);
    expect(flag(c, 'Minutes', 2).disabled).toBe(false);
  },
  'DATE-A06-F13': async (c) => {
    const body = () => c.$('.body');
    expect(body().lastElementChild?.getAttribute('part')).toBe('time');
    await c.button('Time first');
    expect(body().firstElementChild?.getAttribute('part')).toBe('time');
    await c.button('tabs');
    expect(c.$('[role=tablist]')).toBeTruthy();
  },
  'DATE-A06-F14': async (c) => {
    await c.click('2024-03-12');
    expect(String(c.el.getValue())).toContain('2024-03-12T17:00');
  },
  'DATE-A06-F15': async (c) => {
    flag(c, 'Hours', 14).click();
    await c.settle();
    expect(String(c.el.getValue())).toContain('10:15');
    c.$('[part=confirm]').click();
    await c.settle();
    expect(String(c.el.getValue())).toContain('14:15');
  },
  'DATE-A06-F18': async (c) => {
    expect(typeof c.el.getValue()).toBe('string');
    await c.button('epoch');
    expect(typeof c.el.getValue()).toBe('number');
    await c.button('date');
    expect(c.el.getValue()).toBeInstanceOf(Date);
  },
  'DATE-A06-F19': async (c) => {
    expect(c.el.rangeTimes).toBe(true);
    expect(c.el.defaultEndTime).toBe('17:00');
    await c.click('2024-03-12', '2024-03-14');
    expect(JSON.stringify(c.el.rangeValue)).toContain('2024-03-14');
  },
  'DATE-A06-F23': async (c) => {
    c.$('[part=clear]').click();
    await c.settle();
    expect(c.el.getValue()).toBeNull();
  },
  'DATE-A06-F24': async (c) => {
    await c.button('compact');
    expect(c.el.density).toBe('compact');
    await c.button('comfortable');
    expect(c.el.density).toBe('comfortable');
  },
  'DATE-A08-F01': async (c) => {
    await c.click('2024-03-12', '2024-03-13');
    expect(c.el.getSelectedDates()).toEqual(['2024-03-12', '2024-03-13']);
  },
  'DATE-A08-F02': async (c) => {
    await c.click('2024-03-12');
    expect(c.el.getSelectedDates()).toEqual(['2024-03-15']);
  },
  'DATE-A08-F03': async (c) => {
    await c.click('2024-03-01', '2024-03-02', '2024-03-03', '2024-03-04');
    expect(c.el.getSelectedDates()).toHaveLength(3);
    expect(c.log()).toContain('max-selections-reached');
  },
  'DATE-A08-F04': async (c) => {
    await c.click('2024-03-12');
    expect(c.el.getSelectedDates()).toHaveLength(2);
  },
  'DATE-A08-F05': (c) => expect(parts(c, 'chip')).toHaveLength(3),
  'DATE-A08-F06': async (c) => {
    parts(c, 'chip-remove')[1]!.click();
    await c.settle();
    expect(chipDays(c)).toEqual(['2024-03-12', '2024-03-20']);
  },
  'DATE-A08-F07': async (c) => {
    expect(parts(c, 'chip')).toHaveLength(2);
    expect(part(c, 'chips-more')!.textContent).toContain('+2 more');
    await c.button('Show all');
    expect(parts(c, 'chip')).toHaveLength(4);
  },
  'DATE-A08-F08': async (c) => {
    await c.click('2024-03-20', '2024-03-05');
    expect(c.el.getSelectedDates()).toEqual(['2024-03-05', '2024-03-20']);
    await c.button('Pick order');
    expect(c.el.getSelectedDates()).toEqual(['2024-03-20', '2024-03-05']);
  },
  'DATE-A08-F09': async (c) => {
    await c.click('2024-03-10');
    c.day('2024-03-14').dispatchEvent(
      new MouseEvent('click', { bubbles: true, shiftKey: true, detail: 1 }),
    );
    await c.settle();
    expect(c.el.getSelectedDates()).toHaveLength(5);
  },
  'DATE-A08-F10': async (c) => {
    await c.key(' ');
    expect(c.el.getSelectedDates()).toHaveLength(1);
    await c.key(' ');
    expect(c.el.getSelectedDates()).toHaveLength(0);
  },
  'DATE-A08-F11': async (c) => {
    await c.click('2024-03-13');
    expect(String(c.el.getValue())).toContain('2024-03-11');
  },
  'DATE-A08-F12': async (c) => {
    c.el
      .shadowRoot!.querySelectorAll<HTMLElement>('[data-week-number]')[2]!
      .click();
    await c.settle();
    expect(String(c.el.getValue())).toContain('2024-03-11');
  },
  'DATE-A08-F13': async (c) => {
    await c.click('2024-03-13', '2024-03-20');
    expect(c.el.getSelectedDates()).toHaveLength(2);
    await c.click('2024-03-13');
    expect(c.el.getSelectedDates()).toHaveLength(1);
  },
  'DATE-A08-F14': async (c) => {
    await c.click('2024-03-01', '2024-03-02', '2024-03-03');
    expect(c.el.getSelectedDates()).toEqual(['2024-03-02', '2024-03-03']);
  },
  'DATE-A08-F16': async (c) => {
    expect(c.el.mode).toBe('month');
    expect(c.$('[data-cell]')).toBeTruthy();
  },
  'DATE-A08-F17': async (c) => {
    const cells = [
      ...c.el.shadowRoot!.querySelectorAll<HTMLElement>('[data-cell]'),
    ];
    cells[0]!.click();
    await c.settle();
    cells[3]!.click();
    await c.settle();
    expect(c.el.getSelectedDates()).toHaveLength(2);
  },
  'DATE-A08-F19': async (c) => {
    await c.click('2024-03-13');
    expect(c.log()).toContain('"added":["2024-03-13"]');
    await c.click('2024-03-12');
    expect(c.log()).toContain('"removed":["2024-03-12"]');
  },
  'DATE-A08-F20': async (c) => {
    await c.button('Set 3 dates');
    expect(c.el.getSelectedDates()).toHaveLength(3);
    await c.button('Clear');
    expect(c.el.getSelectedDates()).toHaveLength(0);
  },
  'DATE-A08-F21': async (c) => {
    part(c, 'today-button')!.click();
    await c.settle();
    expect(c.el.getSelectedDates()).toContain('2024-03-15');
    part(c, 'clear-button')!.click();
    await c.settle();
    expect(c.el.getSelectedDates()).toHaveLength(0);
  },
  'DATE-A08-F22': async (c) => {
    expect(c.el.getSelectedDates()).toHaveLength(3);
    await c.button('Toggle joined');
    expect(c.el.multiSerialization).toBe('joined');
  },
  'DATE-A08-F23': (c) =>
    expect(
      [...parts(c, 'chip-label')].map((x) => x.textContent!.trim()),
    ).toEqual(['12 Tue', '15 Fri']),
  'DATE-A08-F25': async (c) => {
    await c.click('2024-03-12');
    expect(c.$('[part=live]').textContent).toContain('1 of 4 dates selected');
  },
  'DATE-A08-F26': async (c) => {
    expect(c.el.locale).toBe('de-DE');
    await c.button('en-US');
    expect(c.el.locale).toBe('en-US');
  },
};

test.each(Object.entries(checks))(
  '%s works in its example',
  async (id, check) => {
    await check(await open(id));
  },
);
