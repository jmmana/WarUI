import { afterEach, expect, test, vi } from 'vitest';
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
  const module = (await import(`../examples/date-picker/${id}.ts`)) as {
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

/** A day that must refuse a click while its neighbour accepts one. */
async function refuses(c: Ctx, bad: string, good: string) {
  expect(c.day(bad).getAttribute('aria-disabled')).toBe('true');
  await c.click(bad);
  expect(c.el.getValue()).toBe('2024-03-15');
  await c.click(good);
  expect(c.el.getValue()).toBe(good);
}

const invalidWith = (c: Ctx, text: RegExp) => {
  expect(c.el.hasAttribute('data-invalid')).toBe(true);
  expect(c.$('[part=error]').textContent).toMatch(text);
};

const rangeOf = async (c: Ctx, ...days: string[]) => {
  await c.click(...days);
  return `${c.el.rangeValue?.start}/${c.el.rangeValue?.end}`;
};

const checks: Record<string, (c: Ctx) => Promise<void> | void> = {
  'DATE-A08-F04': (c) => refuses(c, '2024-03-18', '2024-03-20'),
  'DATE-A08-F05': (c) => refuses(c, '2024-03-16', '2024-03-14'),
  'DATE-A08-F06': (c) => refuses(c, '2024-03-21', '2024-03-25'),
  'DATE-A08-F07': (c) => refuses(c, '2024-03-13', '2024-03-14'),
  'DATE-A08-F08': async (c) => {
    expect(c.day('2024-03-01').disabled).toBe(true);
    await refuses(c, '2024-03-19', '2024-03-25');
  },
  'DATE-A08-F09': (c) => {
    expect(c.day('2024-03-20').title).toBe('Office closed.');
    expect(c.day('2024-03-20').dataset.reason).toBe('range');
    expect(c.day('2024-03-16').getAttribute('aria-label')).toContain('weekday');
  },
  'DATE-A08-F10': async (c) => {
    await c.key('ArrowRight');
    await c.key('ArrowRight');
    await c.key('ArrowRight');
    expect(c.focused()).toBe('2024-03-18');
    await c.key('Enter');
    expect(c.el.getValue()).toBe('2024-03-15');
  },
  'DATE-A08-F11': (c) => {
    const cells =
      c.el.shadowRoot!.querySelectorAll<HTMLButtonElement>('[data-cell]');
    expect(cells[3]!.disabled).toBe(true);
    expect(cells[2]!.disabled).toBe(false);
  },
  'DATE-A08-F12': async (c) => {
    expect(await c.sent()).toBe('');
    await c.click('2024-03-20');
    expect(await c.sent()).toBe('sent: date=2024-03-20');
  },
  'DATE-A08-F13': async (c) => {
    await c.type('abc');
    invalidWith(c, /not a date/);
  },
  'DATE-A08-F15': async (c) => {
    await c.type('2024-03-18');
    invalidWith(c, /not available/);
  },
  'DATE-A08-F16': async (c) => {
    expect(c.$('[part=error]')).toBeNull();
    c.el.dispatchEvent(new FocusEvent('focusout'));
    await c.settle();
    expect(c.$('[part=error]').textContent).toMatch(/not available/);
  },
  'DATE-A08-F17': (c) => invalidWith(c, /no está disponible/),
  'DATE-A08-F18': async (c) => {
    await c.click('2024-03-25');
    invalidWith(c, /on or before/);
  },
  'DATE-A08-F19': async (c) => {
    await wait();
    await c.settle();
    invalidWith(c, /Fridays/);
    await c.click('2024-03-14');
    await wait();
    await c.settle();
    expect(c.el.hasAttribute('data-invalid')).toBe(false);
  },
  'DATE-A08-F20': async (c) => {
    expect(c.$('[part=loading]')).not.toBeNull();
    await wait();
    await c.settle();
    expect(c.day('2024-03-05').dataset.reason).toBe('unavailable');
    expect(c.$('[part=loading]')).toBeNull();
  },
  'DATE-A08-F21': async (c) => {
    await wait();
    c.el.navigate('next');
    await c.settle();
    await wait();
    c.el.navigate('previous');
    await c.settle();
    expect(c.log()).toContain('request 2');
    expect(c.log()).not.toContain('request 3');
    await c.button('Reload availability');
    await wait();
    expect(c.log()).toContain('request 3');
  },
  'DATE-A08-F22': async (c) => {
    await wait();
    await c.settle();
    expect(c.log()).toContain('availability-error');
    c.$<HTMLButtonElement>('[part=retry]').click();
    await wait();
    await c.settle();
    expect(c.day('2024-03-05').dataset.reason).toBe('unavailable');
  },
  'DATE-A08-F23': async (c) => {
    await c.button('Set 2024-03-18 from code');
    expect(c.el.getValue()).toBe('2024-03-18');
    invalidWith(c, /not available/);
  },
  'DATE-A08-F24': async (c) => {
    await c.button('Block March 15');
    expect(c.el.checkValidity()).toBe(false);
    await c.button('Unblock');
    expect(c.el.checkValidity()).toBe(true);
  },
  'DATE-A08-F25': async (c) => {
    await c.type('2024-03-18');
    expect(c.log()).toContain('"reason":"date"');
    await c.button('Check validity');
    expect(c.log()).toContain('valid=false');
  },
  'DATE-A08-F26': async (c) => expect(await c.sent()).toBe(''),
  'DATE-A08-F27': (c) =>
    expect(c.$<HTMLButtonElement>('[part=today-button]').disabled).toBe(true),
  'DATE-A08-F28': (c) => {
    expect(c.day('2024-03-18').dataset.reason).toBe('date');
    expect(c.day('2024-03-17').dataset.reason).toBeUndefined();
  },

  'DATE-A06-F01': async (c) => {
    expect(await rangeOf(c, '2024-03-11', '2024-03-14')).toBe(
      '2024-03-11/2024-03-14',
    );
  },
  'DATE-A06-F02': (c) =>
    expect(c.$<HTMLInputElement>('input').value).toBe(
      '2024-03-11 – 2024-03-14',
    ),
  'DATE-A06-F04': async (c) => {
    await c.click('2024-03-11');
    c.day('2024-03-14').dispatchEvent(new MouseEvent('mouseenter'));
    await c.settle();
    expect(c.day('2024-03-12').hasAttribute('data-preview')).toBe(true);
    expect(c.day('2024-03-15').hasAttribute('data-preview')).toBe(false);
  },
  'DATE-A06-F05': (c) => {
    expect(c.day('2024-03-11').dataset.range).toBe('start');
    expect(c.day('2024-03-12').dataset.range).toBe('middle');
    expect(c.day('2024-03-14').dataset.range).toBe('end');
  },
  'DATE-A06-F06': (c) => {
    expect(c.$<HTMLInputElement>('input').value).toBe(
      '2024-03-11 to 2024-03-14',
    );
    expect(c.day('2024-03-11').getAttribute('aria-label')).toContain(
      'Check-in',
    );
  },
  'DATE-A06-F07': async (c) => {
    expect(await rangeOf(c, '2024-03-20', '2024-03-10')).toBe(
      '2024-03-10/2024-03-20',
    );
  },
  'DATE-A06-F08': async (c) => {
    expect(await rangeOf(c, '2024-03-11', '2024-03-12')).toBe(
      '2024-03-11/null',
    );
    expect(await rangeOf(c, '2024-03-13')).toBe('2024-03-11/2024-03-13');
  },
  'DATE-A06-F09': async (c) => {
    await c.click('2024-03-01', '2024-03-20');
    invalidWith(c, /at most 7/);
  },
  'DATE-A06-F10': async (c) => {
    await c.click('2024-03-11', '2024-03-15');
    invalidWith(c, /unavailable/);
    await c.button('Allow blocked days inside');
    expect(await rangeOf(c, '2024-03-15')).toBe('2024-03-11/2024-03-15');
  },
  'DATE-A06-F11': async (c) => {
    expect(await rangeOf(c, '2024-03-11', '2024-03-12')).toBe(
      '2024-03-11/null',
    );
    expect(await rangeOf(c, '2024-03-13')).toBe('2024-03-11/2024-03-13');
  },
  'DATE-A06-F13': async (c) => {
    await c.type('2024-03-20 – 2024-03-11');
    expect(c.el.rangeValue).toEqual({
      start: '2024-03-11',
      end: '2024-03-20',
    });
  },
  'DATE-A06-F14': async (c) => {
    expect(await rangeOf(c, '2024-03-11', '2024-03-11')).toBe(
      '2024-03-11/2024-03-11',
    );
  },
  'DATE-A06-F15': async (c) => {
    await c.click('2024-03-11');
    expect(await c.sent()).toBe('sent: date=2024-03-11/');
  },
  'DATE-A06-F17': async (c) => {
    await c.key('Enter');
    await c.key('ArrowRight');
    await c.key('ArrowRight');
    c.$('[data-cell][tabindex="0"]').dispatchEvent(new FocusEvent('focus'));
    await c.settle();
    expect(c.el.rangeValue?.end).toBeNull();
    await c.key('Enter');
    expect(c.el.rangeValue?.end).not.toBeNull();
  },
  'DATE-A06-F18': async (c) => {
    await c.click('2024-03-11', '2024-03-20');
    expect(c.log()).toContain('"reason":"max-length"');
    invalidWith(c, /at most 3/);
  },
  'DATE-A06-F24': async (c) => {
    expect(await rangeOf(c, '2024-03-11', '2024-03-13')).toBe(
      '2024-03-11/2024-03-13',
    );
    c.$<HTMLButtonElement>('[part=clear-button]').click();
    await c.settle();
    expect(c.el.rangeValue).toEqual({ start: null, end: null });
  },
  'DATE-A06-F26': async (c) => {
    await c.click('2024-03-20', '2024-03-22');
    expect(await c.sent()).toBe('sent: date=2024-03-20/2024-03-22');
    await c.button('Reset');
    expect(await c.sent()).toBe('sent: date=2024-03-11/2024-03-14');
  },

  'DATE-A20-F01': async (c) =>
    expect(await c.sent()).toBe('sent: date=2024-03-15'),
  'DATE-A20-F02': async (c) => {
    const type = c.el.constructor as unknown as { formAssociated: boolean };
    expect(type.formAssociated).toBe(true);
    expect(c.target.querySelector('input[type=hidden]')).toBeNull();
  },
  'DATE-A20-F03': async (c) =>
    expect(await c.sent()).toBe('sent: date=2024-03-20'),
  'DATE-A20-F04': async (c) => {
    await c.click('2024-03-20');
    await c.button('Reset');
    expect(await c.sent()).toBe('sent: date=2024-03-15');
  },
  'DATE-A20-F05': async (c) => {
    await c.button('Restore 2024-03-22');
    expect(await c.sent()).toBe('sent: date=2024-03-22');
  },
  'DATE-A20-F06': async (c) => {
    await c.button('Inspect validity');
    expect(c.log()).toContain('valueMissing=true');
  },
  'DATE-A20-F07': async (c) => {
    await c.button('Minimum 2024-03-20');
    expect(c.el.validity?.rangeUnderflow).toBe(true);
    await c.button('Maximum 2024-03-10');
    expect(c.el.validity?.rangeOverflow).toBe(true);
  },
  'DATE-A20-F08': async (c) => {
    await c.type('abc');
    expect(c.el.validity?.badInput).toBe(true);
  },
  'DATE-A20-F09': async (c) => {
    await c.button('Set server error');
    expect(c.el.validity?.customError).toBe(true);
    expect(await c.sent()).toBe('');
    await c.button('Clear error');
    expect(await c.sent()).toBe('sent: date=2024-03-15');
  },
  'DATE-A20-F10': async (c) => {
    await c.button('checkValidity');
    expect(c.log()).toContain('invalid event');
    expect(c.log()).toContain('false');
  },
  'DATE-A20-F11': async (c) => {
    expect(c.el.touched).toBe(false);
    c.el.dispatchEvent(new FocusEvent('focusout'));
    expect(c.el.touched).toBe(true);
    expect(c.el.hasAttribute('data-touched')).toBe(true);
  },
  'DATE-A20-F12': async (c) => {
    expect(c.el.dirty).toBe(false);
    await c.click('2024-03-20');
    expect(c.el.dirty).toBe(true);
    await c.button('Reset');
    expect(c.el.dirty).toBe(false);
  },
  'DATE-A20-F13': async (c) => {
    c.el.formDisabledCallback(true);
    await c.settle();
    expect(c.$<HTMLInputElement>('input').disabled).toBe(true);
    expect(await c.sent()).toBe('sent: ');
    c.el.formDisabledCallback(false);
    await c.settle();
    expect(c.$<HTMLInputElement>('input').disabled).toBe(false);
  },
  'DATE-A20-F14': async (c) => {
    await c.click('2024-03-20');
    expect(await c.sent()).toBe('sent: date=2024-03-15');
  },
  'DATE-A20-F15': async (c) =>
    expect(await c.sent()).toBe(`sent: date=${Date.UTC(2024, 2, 15)}`),
  'DATE-A20-F16': async (c) =>
    expect(await c.sent()).toBe('sent: date=15/03/2024'),
  'DATE-A20-F17': async (c) =>
    expect(await c.sent()).toBe('sent: date=2024-03-11/2024-03-14'),
  'DATE-A20-F19': async (c) =>
    expect(await c.sent()).toBe('sent: date=2024-03-16'),
  'DATE-A20-F20': async (c) => expect(await c.sent()).toBe('sent: '),
  'DATE-A20-F21': async (c) => {
    expect(c.el.closest('form')).toBeNull();
    expect(c.el.getAttribute('form')).toBe(c.target.querySelector('form')!.id);
  },
  'DATE-A20-F22': async (c) => {
    expect(c.$('[part=error]')).toBeNull();
    await c.sent();
    expect(c.$('[part=error]').textContent).toMatch(/Choose a date/);
  },
  'DATE-A20-F23': async (c) => {
    expect(c.el.hasAttribute('data-invalid')).toBe(true);
    await c.click(c.$('[data-cell][tabindex="0"]').getAttribute('data-day')!);
    expect(c.el.hasAttribute('data-invalid')).toBe(false);
    expect(c.el.hasAttribute('data-dirty')).toBe(true);
  },
  'DATE-A20-F27': async (c) =>
    expect(await c.sent()).toBe('sent: date=2024-03-15&weekday=5'),

  'DATE-A15-F02': async (c) => {
    await c.button('focus()');
    expect(c.el.shadowRoot!.activeElement?.getAttribute('data-day')).toBe(
      c.focused(),
    );
  },
  'DATE-A15-F04': async (c) => {
    c.el.show();
    await c.settle();
    await c.key('Escape');
    expect(c.el.open).toBe(false);
    expect(c.log()).toContain('reason: escape');
    expect(c.log()).not.toContain('the page got Escape');
  },
  'DATE-A15-F05': async (c) => {
    c.$('input').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        altKey: true,
        bubbles: true,
      }),
    );
    await c.settle();
    expect(c.el.open).toBe(true);
    expect(c.focused()).toBe('2024-03-15');
  },
  'DATE-A15-F06': async (c) => {
    await c.key('PageDown');
    expect(c.focused()).toBe('2024-04-15');
    await c.key('PageUp');
    expect(c.focused()).toBe('2024-03-15');
  },
  'DATE-A15-F07': async (c) => {
    await c.key('PageDown', { shiftKey: true });
    expect(c.focused()).toBe('2025-03-15');
  },
  'DATE-A15-F08': async (c) => {
    await c.key('Home');
    expect(c.focused()).toBe('2024-03-11');
    await c.key('End');
    expect(c.focused()).toBe('2024-03-17');
  },
  'DATE-A15-F09': async (c) => {
    await c.key('Home', { ctrlKey: true });
    expect(c.focused()).toBe('2024-03-01');
    await c.key('End', { metaKey: true });
    expect(c.focused()).toBe('2024-03-31');
  },
  'DATE-A15-F10': async (c) => {
    await c.key('PageDown');
    expect(c.focused()).toBe('2024-03-20');
    await c.key('PageUp');
    expect(c.focused()).toBe('2024-03-10');
  },
  'DATE-A15-F11': async (c) => {
    c.el.show();
    await c.settle();
    const clear = c.$('[part=clear-button]');
    clear.focus();
    clear.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }),
    );
    // The popup closes after the browser has had its turn to move focus.
    await vi.waitFor(() => expect(c.el.isOpen()).toBe(false));
  },
  'DATE-A15-F12': async (c) => {
    c.el.style.direction = 'rtl';
    await c.key('ArrowRight');
    expect(c.focused()).toBe('2024-03-14');
  },
  'DATE-A15-F13': async (c) => {
    c.$('[data-kind=month]').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
    );
    await c.settle();
    expect(c.$('[data-kind=month]').textContent).toContain('04');
  },
  'DATE-A15-F14': async (c) => {
    const press = async (kind: string, key: string) => {
      c.$(`[data-kind=${kind}]`).dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
      await c.settle();
    };
    await press('day', '2');
    await press('day', '1');
    expect(c.$('[data-kind=day]').textContent).toContain('21');
    await press('day', 'Backspace');
    expect(c.$('[data-kind=day]').textContent).not.toContain('21');
  },
  'DATE-A15-F15': async (c) => {
    c.$('[data-kind=month]').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
    );
    await c.settle();
    expect(c.$('[data-kind=month]').textContent).toContain('12');
  },
  'DATE-A15-F16': async (c) => {
    await c.key('ArrowRight');
    await c.key('Enter');
    expect(c.focused()).toMatch(/^2024-04/);
  },
  'DATE-A15-F17': async (c) => {
    for (const k of 'jul') await c.key(k);
    expect(c.focused()).toBe('2024-07-01');
    await wait(950);
    for (const k of '2030') await c.key(k);
    expect(c.focused()).toBe('2030-07-01');
  },
  'DATE-A15-F18': async (c) => {
    await c.key('t');
    expect(c.focused()).toBe('2024-03-21');
    expect(c.el.getValue()).toBe('2024-03-15');
    await c.key('Delete');
    expect(c.el.getValue()).toBeNull();
  },
  'DATE-A15-F19': async (c) => {
    await c.key('l');
    await c.key('j');
    expect(c.focused()).toBe('2024-03-23');
  },
  'DATE-A15-F20': async (c) => {
    await c.button('Check bindings');
    for (const type of ['duplicate', 'reserved', 'essential-removed'])
      expect(c.log()).toContain(`"type":"${type}"`);
  },
  'DATE-A15-F21': (c) => {
    expect(c.$('[part=shortcuts]').textContent).toContain('Shift+PageUp');
    expect(c.el.getShortcuts().length).toBeGreaterThan(10);
  },
  'DATE-A15-F22': async (c) => {
    await c.key('Enter');
    await c.key('ArrowDown');
    await c.key('Enter');
    const { start, end } = c.el.rangeValue!;
    expect(Date.parse(end!) - Date.parse(start!)).toBe(7 * 86_400_000);
  },
  'DATE-A15-F23': async (c) => {
    await c.key('ArrowRight');
    expect(c.$('[part=live]').textContent.trim()).toBe('');
    await c.key('PageDown');
    expect(c.$('[part=live]').textContent).toContain('April 2024');
  },
  'DATE-A15-F24': async (c) => {
    await c.key('PageDown');
    expect(c.focused()).toBe('2024-03-15');
    await c.key('PageUp');
    expect(c.focused()).toBe('2024-02-15');
  },
  'DATE-A15-F25': async (c) => {
    const stops = c.el.shadowRoot!.querySelectorAll(
      '[data-cell][tabindex="0"]',
    );
    expect(stops.length).toBe(1);
    await c.key('Escape');
    expect(c.day('2024-03-15')).not.toBeNull();
  },
  'DATE-A15-F26': async (c) => {
    await c.key('ArrowRight', { isComposing: true });
    await c.key('ArrowRight', { altKey: true });
    expect(c.focused()).toBe('2024-03-15');
  },

  'DATE-A11-F01': async (c) => {
    const first = () => c.$('[role=columnheader]').getAttribute('abbr');
    expect(first()).toBe('Sunday');
    await c.button('German locale');
    expect(first()).toBe('Montag');
  },
  'DATE-A11-F02': (c) =>
    expect(c.$('[role=columnheader]').getAttribute('abbr')).toBe('Saturday'),
  'DATE-A11-F03': async (c) => {
    const head = () => c.$('[role=columnheader]').textContent!.trim();
    expect(head()).toBe('M');
    await c.button('long');
    expect(head()).toBe('Monday');
  },
  'DATE-A11-F04': (c) =>
    expect(c.$('[role=columnheader]').textContent!.trim()).toBe('D1'),
  'DATE-A11-F08': (c) =>
    expect(c.$('[data-week-number]').textContent!.trim()).toBe('9'),
  'DATE-A11-F09': async (c) => {
    expect(c.$('[data-week-number]').textContent!.trim()).toBe('52');
    await c.button('Locale rule');
    expect(c.$('[data-week-number]').textContent!.trim()).toBe('1');
  },
  'DATE-A11-F11': (c) =>
    expect(c.$('span.week-number').textContent!.trim()).toBe('CW'),
  'DATE-A11-F12': (c) =>
    expect(c.$('[data-week-number]').textContent!.trim()).toBe('S26'),
  'DATE-A11-F13': async (c) => {
    c.el
      .shadowRoot!.querySelectorAll<HTMLElement>('[data-week-number]')[3]!
      .click();
    await c.settle();
    expect(String(c.el.getValue())).toContain('2024-03-18');
  },
  'DATE-A11-F18': async (c) => {
    c.el
      .shadowRoot!.querySelectorAll<HTMLElement>('[data-week-number]')[2]!
      .click();
    await c.settle();
    expect(c.log()).toContain('6 usable, 1 blocked');
  },
};

test.each(Object.entries(checks))(
  '%s works in its example',
  async (id, check) => {
    await check(await open(id));
  },
);
