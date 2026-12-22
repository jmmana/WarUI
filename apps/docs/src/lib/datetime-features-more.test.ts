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

const day = (iso: string) => `[data-day="${iso}"]`;
const off = (c: Ctx, iso: string) => {
  const cell = c.$(day(iso)) as HTMLButtonElement;
  return cell.disabled || cell.getAttribute('aria-disabled') === 'true';
};
const pick = async (c: Ctx, ...days: string[]) => {
  for (const d of days) await c.tap(day(d));
};
const key = async (c: Ctx, selector: string, name: string, init = {}) => {
  c.$(selector).dispatchEvent(
    new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      composed: true,
      ...init,
    }),
  );
  await c.settle();
};
const enter = async (c: Ctx, value: string, selector = 'input[part=input]') => {
  const input = c.$(selector) as HTMLInputElement;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  await key(c, selector, 'Enter');
};
const typed =
  (text: string, value: string): Check =>
  async (c) => {
    await c.type(text);
    expect(c.el.getValue()).toBe(value);
  };
const shows =
  (expected: string): Check =>
  (c) =>
    expect(c.input()).toBe(expected);
const hours = (c: Ctx) =>
  c.all('[aria-label=Hours] button') as HTMLButtonElement[];
const minutesOff = (c: Ctx, label: string) =>
  (c.all('[aria-label=Minutes] button') as HTMLButtonElement[]).find(
    (b) => b.textContent!.trim() === label,
  )!.disabled;
const note = (c: Ctx) => c.target.textContent!;
const popup = (c: Ctx) => c.$('[part=popup]');
const outside = async (c: Ctx, node: Element = document.body) => {
  node.dispatchEvent(
    new PointerEvent('pointerdown', { bubbles: true, composed: true }),
  );
  await c.settle();
};
const sheetOpens: Check = async (c) => {
  await c.show();
  expect(c.$('dialog [part=panel]')).toBeTruthy();
};
const opens: Check = async (c) => {
  await c.button('Open');
  expect(c.el.open).toBe(true);
};

const checks: Record<string, Check> = {
  'DATE-A07-F01': async (c) => {
    await enter(c, '2024-03-18', 'input[data-end=end]');
    expect(c.range()).toBe('2024-03-11..2024-03-18');
  },
  'DATE-A07-F02': async (c) => {
    await enter(c, '2024-03-04 – 2024-03-08');
    expect(c.range()).toBe('2024-03-04..2024-03-08');
  },
  'DATE-A07-F03': async (c) => {
    await pick(c, '2024-03-04');
    c.$(day('2024-03-07')).dispatchEvent(new MouseEvent('mouseenter'));
    await c.settle();
    expect(c.$(day('2024-03-06')).hasAttribute('data-preview')).toBe(true);
  },
  'DATE-A07-F04': async (c) => {
    await pick(c, '2024-03-04');
    c.$(day('2024-03-06')).dispatchEvent(new FocusEvent('focus'));
    await c.settle();
    expect(c.text('[part=range-summary]')).toBe('3 days, 2 nights');
  },
  'DATE-A07-F05': async (c) => {
    expect(c.all('[part=month]')).toHaveLength(2);
    await pick(c, '2024-03-28', '2024-04-02');
    expect(c.range()).toBe('2024-03-28..2024-04-02');
    expect(c.text('[part=month] .month-title')).toBe('March 2024');
  },
  'DATE-A07-F06': async (c) => {
    await c.tap('[part=range-ends] [data-end=end]');
    await pick(c, '2024-03-20');
    expect(c.range()).toBe('2024-03-11..2024-03-20');
  },
  'DATE-A07-F07': async (c) => {
    await pick(c, '2024-03-04');
    await key(c, 'input[part=input]', 'Escape');
    expect(c.el.rangeValue!.start).toBeNull();
  },
  'DATE-A07-F08': async (c) => {
    await pick(c, '2024-03-04', '2024-03-04');
    expect(c.range()).toBe('2024-03-04..2024-03-04');
    await c.button('Forbid same day');
    await pick(c, '2024-03-05', '2024-03-05');
    expect(c.range()).toBe('2024-03-05..null');
  },
  'DATE-A07-F09': async (c) => {
    await pick(c, '2024-03-20', '2024-03-10');
    expect(c.range()).toBe('2024-03-10..2024-03-20');
  },
  'DATE-A07-F10': async (c) => {
    await pick(c, '2024-03-20', '2024-03-10');
    expect(c.range()).toBe('2024-03-10..null');
    await c.button('reject');
    await pick(c, '2024-03-20', '2024-03-10');
    expect(c.range()).toBe('2024-03-20..null');
  },
  'DATE-A07-F11': async (c) => {
    await enter(c, '2024-03-20 – 2024-03-10');
    expect(c.el.rangeValue?.start ?? null).toBeNull();
    expect(c.log()).toBeDefined();
  },
  'DATE-A07-F12': async (c) => {
    await pick(c, '2024-03-04', '2024-03-05');
    expect(c.range()).toBe('2024-03-04..null');
  },
  'DATE-A07-F13': async (c) => {
    await pick(c, '2024-03-04', '2024-03-15');
    expect(c.range()).toBe('2024-03-04..null');
  },
  'DATE-A07-F14': async (c) => {
    await pick(c, '2024-03-04');
    c.$(day('2024-03-05')).dispatchEvent(new MouseEvent('mouseenter'));
    await c.settle();
    expect(note(c)).toContain('2 days is not allowed');
  },
  'DATE-A07-F15': async (c) => {
    await pick(c, '2024-03-12', '2024-03-14');
    expect(c.range()).toBe('2024-03-12..null');
    await c.button('Allow disabled inside');
    await pick(c, '2024-03-14');
    expect(c.range()).toBe('2024-03-12..2024-03-14');
  },
  'DATE-A07-F16': async (c) => {
    await pick(c, '2024-03-12');
    expect(c.el.hasAttribute('data-invalid')).toBe(false);
  },
  'DATE-A07-F17': async (c) => {
    const input = c.$(
      '[part=range-times] [data-end=start]',
    ) as HTMLInputElement;
    input.value = '08:30';
    input.dispatchEvent(new Event('change'));
    await c.settle();
    expect(c.el.getRangeDateTimes().start).toBe('2024-03-11T08:30');
  },
  'DATE-A07-F18': (c) => {
    expect(c.el.getRangeDateTimes()).toEqual({
      start: '2024-03-11T15:00',
      end: '2024-03-14T11:00',
    });
    expect(c.text('[part=range-summary]')).toBe('4 days, 3 nights');
  },
  'DATE-A07-F19': async (c) => {
    const input = c.$('[part=range-times] [data-end=end]') as HTMLInputElement;
    input.value = '08:00';
    input.dispatchEvent(new Event('change'));
    await c.settle();
    expect(c.log()).toContain('range-invalid');
  },
  'DATE-A07-F20': async (c) => {
    await c.tap('[part=range-ends] [data-end=start]');
    await pick(c, '2024-03-05');
    expect(c.range()).toBe('2024-03-05..2024-03-14');
  },
  'DATE-A07-F21': async (c) => {
    await pick(c, '2024-03-04', '2024-03-06');
    expect(c.log()).toContain('range-change');
  },
  'DATE-A07-F22': async (c) => {
    await c.button('Set first week');
    await c.button('Set too long');
    expect(c.range()).toBe('2024-03-04..2024-03-08');
    expect(c.log()).toContain('accepted: false');
  },
  'DATE-A07-F23': async (c) => {
    c.target
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await c.settle();
    const fake = (c.el as unknown as { fake: { value: unknown } }).fake;
    const sent =
      fake.value instanceof FormData
        ? [...fake.value.values()].join()
        : String(fake.value);
    expect(sent).toContain('2024-03-11');
    expect(sent).toContain('2024-03-14');
  },
  'DATE-A07-F24': (c) =>
    expect(c.text('[part=range-summary]')).toBe('4 days, 3 nights'),
  'DATE-A07-F25': async (c) => {
    await pick(c, '2024-03-05', '2024-03-07');
    expect(c.text('[part=error]')).toContain('Monday');
  },
  'DATE-A07-F26': (c) => expect(note(c)).toContain('71 hours'),

  'DATE-A10-F01': (c) => {
    expect(off(c, '2024-03-04')).toBe(true);
    expect(off(c, '2024-03-05')).toBe(false);
    expect(off(c, '2024-03-26')).toBe(true);
  },
  'DATE-A10-F02': (c) => {
    expect(hours(c)[8]!.disabled).toBe(true);
    expect(hours(c)[9]!.disabled).toBe(false);
    expect(hours(c)[18]!.disabled).toBe(true);
  },
  'DATE-A10-F03': (c) => {
    expect(off(c, '2024-03-14')).toBe(true);
    expect(hours(c)[9]!.disabled).toBe(true);
    expect(minutesOff(c, '15')).toBe(true);
    expect(minutesOff(c, '30')).toBe(false);
  },
  'DATE-A10-F04': (c) => expect(off(c, '2024-03-19')).toBe(true),
  'DATE-A10-F05': (c) => expect(off(c, '2024-03-23')).toBe(true),
  'DATE-A10-F06': (c) => expect(off(c, '2024-03-16')).toBe(true),
  'DATE-A10-F07': async (c) => {
    expect(off(c, '2024-03-14')).toBe(true);
    await c.button('Swap past and future');
    expect(off(c, '2024-03-14')).toBe(false);
    expect(off(c, '2024-03-16')).toBe(true);
  },
  'DATE-A10-F08': (c) => expect(c.$(day('2024-03-12')).title).toBe('Closed'),
  'DATE-A10-F09': (c) => {
    expect(off(c, '2024-03-18')).toBe(false);
    expect(off(c, '2024-03-19')).toBe(true);
  },
  'DATE-A10-F10': (c) => {
    expect(hours(c)[12]!.disabled).toBe(true);
    expect(hours(c)[14]!.disabled).toBe(false);
  },
  'DATE-A10-F11': (c) => {
    expect(hours(c)[11]!.disabled).toBe(true);
    expect(minutesOff(c, '45')).toBe(true);
  },
  'DATE-A10-F12': (c) => {
    expect(c.$(day('2024-03-16')).dataset.reason).toBe('weekday');
    expect(note(c)).toContain('line-through');
  },
  'DATE-A10-F13': (c) => {
    const cells = c.all('[data-cell]') as HTMLButtonElement[];
    expect(cells.filter((b) => !b.disabled)).toHaveLength(4);
  },
  'DATE-A10-F14': async (c) => {
    await c.tap('[part=previous]');
    expect(c.text('[part=title]')).toContain('March');
  },
  'DATE-A10-F15': async (c) => {
    c.$(day('2024-03-16')).dispatchEvent(new FocusEvent('focus'));
    expect(c.text('[part=reason]')).toContain('weekday');
  },
  'DATE-A10-F16': async (c) => {
    await c.type('2024-04-02');
    expect(c.$('input[part=input]').getAttribute('aria-invalid')).toBe('true');
    expect(c.el.getValue()).not.toBe('2024-03-25');
  },
  'DATE-A10-F17': typed('2024-03-16', '2024-03-15'),
  'DATE-A10-F18': (c) => {
    c.$(day('2024-03-12')).dispatchEvent(new MouseEvent('mouseenter'));
    expect(c.text('[part=reason]')).toBe('Inventory');
  },
  'DATE-A10-F19': async (c) => {
    await c.button('Pick lunch time');
    expect(c.text('[part=error]')).toBe('Lunch break');
  },
  'DATE-A10-F20': async (c) => {
    await pick(c, '2024-03-12', '2024-03-14');
    expect(c.log()).toContain('disabled-inside');
  },
  'DATE-A10-F21': async (c) => {
    expect(off(c, '2024-03-18')).toBe(false);
    await c.button('Advance today');
    expect(off(c, '2024-03-18')).toBe(true);
  },
  'DATE-A10-F22': (c) => expect(off(c, '2024-03-07')).toBe(true),
  'DATE-A10-F23': (c) =>
    expect((c.$('[data-preset=last7]') as HTMLButtonElement).disabled).toBe(
      true,
    ),
  'DATE-A10-F24': (c) => {
    expect(c.input()).toBe('2024-03-15 10:00 +09:00');
    expect(hours(c)[8]!.disabled).toBe(true);
  },
  'DATE-A10-F25': (c) => {
    expect(c.el.getConstraintConflicts()).toHaveLength(2);
    expect(note(c)).toContain('minTime is after maxTime');
  },

  'DATE-A13-F01': shows('Fri 15 Mar 2024'),
  'DATE-A13-F02': async (c) => {
    await c.button('dd/MM/yy');
    expect(c.input()).toBe('15/03/24');
  },
  'DATE-A13-F03': (c) => {
    expect(c.input()).toBe('15/03/2024');
    expect(c.el.getValue()).toBe('2024-03-15');
  },
  'DATE-A13-F04': async (c) => {
    await c.button('de-DE');
    expect(c.input()).toMatch(/^15\.0?3\.(20)?24$/);
  },
  'DATE-A13-F05': async (c) => {
    expect(c.input()).toBe('March 15, 2024');
    await c.button('full');
    expect(c.input()).toBe('Friday, March 15, 2024');
  },
  'DATE-A13-F06': async (c) => {
    expect(c.input()).toBe('2024-03-15 3:05 PM');
    await c.button('yyyy-MM-dd HH:mm');
    expect(c.input()).toBe('2024-03-15 15:05');
  },
  'DATE-A13-F07': shows('Day 15 of March'),
  'DATE-A13-F08': (c) => expect(c.text('[part=title]')).toBe('Mar 24'),
  'DATE-A13-F09': async (c) => {
    await c.button('narrow');
    expect(c.all('[role=columnheader]')[0]!.textContent!.trim()).toHaveLength(
      1,
    );
    await c.button('EEE d MMM');
    expect(c.input()).toBe('Fri 15 Mar');
  },
  'DATE-A13-F10': async (c) => {
    await c.type('15/03/2024');
    expect(c.text('[part=error]')).toBe('Use yyyy-MM-dd.');
  },
  'DATE-A13-F11': typed('15/04/2024', '2024-04-15'),
  'DATE-A13-F12': typed('tomorrow', '2024-03-16'),
  'DATE-A13-F13': typed('-2w', '2024-03-01'),
  'DATE-A13-F14': typed('next fri', '2024-03-22'),
  'DATE-A13-F15': typed('payday', '2024-03-28'),
  'DATE-A13-F16': shows('2024-03-15 (weekday)'),
  'DATE-A13-F17': typed('D75', '2024-03-15'),
  'DATE-A13-F18': typed('01/02/51', '1951-02-01'),
  'DATE-A13-F19': (c) =>
    expect(String(c.el.getValue())).toMatch(/^2024-03-15T10:30.*\+01:00$/),
  'DATE-A13-F20': async (c) => {
    expect(c.input()).toBe('2024-03-15 10:30 +09:00');
    await c.button('name');
    expect(c.input()).toContain('GMT+9');
  },
  'DATE-A13-F21': (c) => {
    expect(
      (c.$('input[part=input]') as HTMLInputElement).placeholder,
    ).toBeTruthy();
    expect(c.text('[part=hint]')).toBeTruthy();
  },
  'DATE-A13-F22': async (c) => {
    const input = c.$('input[part=input]') as HTMLInputElement;
    input.value = '03/04/2024';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await c.settle();
    expect(c.text('[part=parse-preview]')).toContain('April 3, 2024');
    expect(c.text('[part=parse-preview]')).toContain('could be swapped');
  },
  'DATE-A13-F23': (c) => expect(c.input()).toContain('٢٠٢٤'),
  'DATE-A13-F24': async (c) => {
    await c.type('2024-3-5');
    expect(c.input()).toBe('2024-03-05');
  },
  'DATE-A13-F25': async (c) => {
    await c.button('Format 1 May');
    await c.button('Parse +1w');
    expect(c.log()).toContain('01/05/2024');
    expect(c.log()).toContain('2024-03-22');
  },
  'DATE-A13-F26': async (c) => {
    for (const type of ['date', 'epoch', 'iso']) {
      await c.button(type);
      expect(c.input()).toBe('2 April 2024');
    }
  },

  'DATE-A16-F04': async (c) => {
    await key(c, 'input[part=input]', 'ArrowDown', { altKey: true });
    expect(c.el.open).toBe(true);
  },
  'DATE-A16-F06': async (c) => {
    await c.button('Open');
    await outside(c, c.target.querySelector('[data-helper]')!);
    expect(c.el.open).toBe(true);
    await outside(c);
    expect(c.el.open).toBe(false);
  },
  'DATE-A16-F07': async (c) => {
    await c.button('Toggle keep on Escape');
    await c.show();
    await key(c, '[part=popup]', 'Escape');
    expect(c.el.open).toBe(true);
    await c.button('Toggle keep on Escape');
    await pick(c, '2024-03-20');
    await key(c, '[part=popup]', 'Escape');
    expect(c.el.open).toBe(false);
    expect(c.el.getValue()).toBe('2024-03-15');
  },
  'DATE-A16-F08': async (c) => {
    await c.button('Open');
    const other = document.createElement('button');
    document.body.append(other);
    other.focus();
    await c.settle();
    expect(c.el.open).toBe(false);
  },
  'DATE-A16-F09': async (c) => {
    await c.button('Toggle focus return');
    expect(c.el.noReturnFocus).toBe(true);
    await c.show();
    await key(c, '[part=popup]', 'Escape');
    expect(c.root.activeElement).not.toBe(c.$('input[part=input]'));
  },
  'DATE-A16-F10': async (c) => {
    await c.button('top-start');
    expect(c.el.placement).toBe('top-start');
    expect(c.el.open).toBe(true);
  },
  'DATE-A16-F11': async (c) => {
    Element.prototype.scrollIntoView ??= () => undefined;
    await c.button('Move to window bottom');
    expect(popup(c).hidden).toBe(false);
  },
  'DATE-A16-F12': async (c) => {
    await opens(c);
    expect(c.el.style.marginLeft).toBe('auto');
  },
  'DATE-A16-F13': async (c) => {
    await c.button('Toggle inline');
    expect(c.$('[part=inline] [part=panel]')).toBeTruthy();
  },
  'DATE-A16-F14': async (c) => {
    await opens(c);
    expect(popup(c).hidden).toBe(false);
    expect(note(c)).toContain('9999');
  },
  'DATE-A16-F15': async (c) => {
    await c.button('Open');
    document.dispatchEvent(new Event('scroll'));
    await c.settle();
    expect(c.el.open).toBe(false);
    await c.button('block');
    await c.button('Open');
    const wheel = new Event('wheel', { cancelable: true, bubbles: true });
    document.body.dispatchEvent(wheel);
    expect(wheel.defaultPrevented).toBe(true);
  },
  'DATE-A16-F16': async (c) => {
    await opens(c);
    await c.button('Push field down');
    expect(c.el.style.marginTop).toBe('4rem');
    expect(popup(c).hidden).toBe(false);
  },
  'DATE-A16-F17': async (c) => {
    await c.button('slide');
    expect(popup(c).dataset.animation).toBe('slide');
  },
  'DATE-A16-F18': async (c) => {
    await c.button('open = true');
    expect(popup(c).hidden).toBe(false);
    await c.button('open = false');
    expect(popup(c).hidden).toBe(true);
    expect(c.log()).toContain('open-change');
  },
  'DATE-A16-F19': async (c) => {
    await c.button('Open dialog');
    await c.show();
    await key(c, '[part=popup]', 'Escape');
    expect(c.el.open).toBe(false);
    expect(c.target.querySelector('dialog')!.open).toBe(true);
  },
  'DATE-A16-F20': async (c) => {
    await c.button('Open');
    await c.tap('[part=title]');
    expect(c.all('[role=listbox]').length).toBeGreaterThan(0);
  },
  'DATE-A16-F21': async (c) => {
    await c.button('Open');
    expect(popup(c).getAttribute('aria-modal')).toBe('true');
    expect(c.root.activeElement?.getAttribute('data-day')).toBe('2024-03-15');
  },
  'DATE-A16-F22': async (c) => {
    await c.button('toggle');
    expect(c.el.open).toBe(true);
    await c.button('reposition');
    await c.button('hide');
    expect(c.el.open).toBe(false);
  },
  'DATE-A16-F23': async (c) => {
    await c.button('Toggle guard');
    await c.button('Open');
    expect(c.el.open).toBe(false);
    expect(c.log()).toContain('open refused');
  },
  'DATE-A16-F24': (c) => {
    expect(c.$('[part=inline] [part=panel]')).toBeTruthy();
    expect(c.root.querySelector('input[part=input]')).toBeNull();
  },
  'DATE-A16-F25': async (c) => {
    await sheetOpens(c);
    await c.button('Switch variant');
    await c.button('Open');
    expect(c.$('[part=popup] [part=panel]')).toBeTruthy();
  },
  'DATE-A16-F26': async (c) => {
    await opens(c);
    expect(c.$('[part=panel]').getAttribute('dir')).toBe('rtl');
  },
};

test.each(Object.entries(checks))('%s', async (id, check) => {
  await check(await open(id));
});
