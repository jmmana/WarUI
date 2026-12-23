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

const checks: Record<string, Check> = {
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
  'DATE-A12-F01': async (c) => {
    await c.button('Page says German');
    expect(c.text('[part=title]')).toBe('März 2024');
  },
  'DATE-A12-F02': (c) => expect(c.text('[part=title]')).toBe('mars 2024'),
  'DATE-A12-F03': async (c) => {
    expect(header(c)).toBe('L');
    await c.button('Long');
    expect(header(c)).toBe('lunes');
  },
  'DATE-A12-F04': async (c) => {
    expect(header(c)).toBe('Sun');
    await c.button('Spain');
    expect(header(c)).toBe('lun');
  },
  'DATE-A12-F05': (c) => expect(c.input()).toBe('15.03.24'),
  'DATE-A12-F06': (c) => expect(c.input()).toBe('Friday, 15 of March 2024'),
  'DATE-A12-F07': async (c) => {
    await c.type('20 marzo 2024');
    expect(c.el.getValue()).toBe('2024-03-20');
  },
  'DATE-A12-F08': (c) => {
    expect(c.input()).toBe('٢٠٢٤-٠٣-١٥');
    expect(c.text(c.day('2024-03-15'))).toBe('١٥');
  },
  'DATE-A12-F09': async (c) => {
    await c.type('२०२४-०३-२०');
    expect(c.el.getValue()).toBe('2024-03-20');
  },
  'DATE-A12-F10': (c) => {
    expect(c.text('[part=today-button]')).toBe('Hoy');
    expect(c.text('[part=clear-button]')).toBe('Vaciar');
  },
  'DATE-A12-F11': (c) =>
    expect(c.$('[part=next]').getAttribute('aria-label')).toBe(
      'Siguiente: mes',
    ),
  'DATE-A12-F12': (c) =>
    expect(c.$(c.day('2024-03-15')).title).toBe('Ese día no está disponible.'),
  'DATE-A12-F13': async (c) => {
    await c.button('es-ES');
    expect(c.text('[part=today-button]')).toBe('Hoy');
    expect(c.el.getValue()).toBe('2024-03-15');
  },
  'DATE-A12-F14': (c) =>
    expect(c.text('[part=today-button]')).toBe("Aujourd'hui"),
  'DATE-A12-F15': (c) => expect(c.text('[part=today-button]')).toBe('Hoy'),
  'DATE-A12-F16': (c) =>
    expect(c.$('[part=panel]').getAttribute('dir')).toBe('rtl'),
  'DATE-A12-F17': async (c) => {
    const weekend = (iso: string) =>
      c.$(c.day(iso)).hasAttribute('data-weekend');
    expect([weekend('2024-03-15'), weekend('2024-03-17')]).toEqual([
      true,
      false,
    ]);
    await c.button('United States');
    expect(weekend('2024-03-17')).toBe(true);
  },
  'DATE-A12-F18': async (c) => {
    const first = () => c.text('[data-week-number]');
    expect(first()).toBe('52');
    await c.button('Locale rule');
    expect(first()).toBe('1');
  },
  'DATE-A12-F19': (c) =>
    expect(c.$('input[part=input]').getAttribute('placeholder')).toBe(
      'dd/MM/aaaa',
    ),
  'DATE-A12-F20': async (c) => {
    await c.tap(c.day('2024-03-11'));
    await c.tap(c.day('2024-03-11'));
    expect(c.text('[part=range-count]')).toBe('1 day selected');
    await c.tap(c.day('2024-03-11'));
    await c.tap(c.day('2024-03-13'));
    expect(c.text('[part=range-count]')).toBe('3 days selected');
  },
  'DATE-A12-F21': (c) => expect(c.text('[part=relative]')).toBe('tomorrow'),
  'DATE-A12-F22': (c) =>
    expect(c.text(`${c.day('2024-03-15')} .second`)).toBe('5'),
  'DATE-A12-F23': (c) => {
    expect(c.input()).toBe('15.03.24');
    expect(c.text('[part=today-button]')).toBe('Today');
  },
  'DATE-A12-F24': async (c) => {
    await c.button('Validate pack');
    expect(c.log()).toContain('missing basics: 0');
  },
  'DATE-A12-F25': (c) => expect(c.text('[part=title]')).toBe('March 2024'),
  'DATE-A12-F26': (c) => expect(c.input()).toBe('2024/03/15'),
  'DATE-A18-F01': (c) =>
    expect(c.el.getAttribute('color-scheme')).toBe('light'),
  'DATE-A18-F03': (c) => expect(c.el.getAttribute('color-scheme')).toBe('auto'),
  'DATE-A18-F04': token('--war-dtp-cell-size', '2.75rem'),
  'DATE-A18-F05': attr('filled', 'appearance', 'filled'),
  'DATE-A18-F06': attr('lg', 'size', 'lg'),
  'DATE-A18-F07': attr('compact', 'density', 'compact'),
  'DATE-A18-F08': async (c) => {
    expect(c.el.style.getPropertyValue('--war-dtp-on-accent')).toBe(
      'var(--war-color-on-surface)',
    );
    await c.button('Navy');
    expect(c.el.style.getPropertyValue('--war-dtp-on-accent')).toBe(
      'var(--war-color-surface)',
    );
  },
  'DATE-A18-F09': token('--war-dtp-radius', '1rem'),
  'DATE-A18-F10': (c) => {
    expect(c.target.querySelector('style')!.textContent).toContain('::part');
    expect(c.$('[part~=day]')).toBeTruthy();
  },
  'DATE-A18-F11': (c) =>
    expect(c.$('[part~=title]').classList.contains('brand-title')).toBe(true),
  'DATE-A18-F12': (c) =>
    expect(c.$('[part~=title]').style.fontStyle).toBe('italic'),
  'DATE-A18-F13': async (c) => {
    expect(c.el.hasAttribute('data-empty')).toBe(false);
    await c.tap('[part=clear-button]');
    expect(c.el.hasAttribute('data-empty')).toBe(true);
  },
  'DATE-A18-F14': (c) =>
    expect(c.$(c.day('2024-03-25')).getAttribute('part')).toBe('day payday'),
  'DATE-A18-F15': token('--war-dtp-radius', '0px'),
  'DATE-A18-F16': token('--war-dtp-font-family', 'Georgia, serif'),
  'DATE-A18-F17': token('--war-dtp-focus-width', '4px'),
  'DATE-A18-F18': async (c) => {
    await c.show();
    expect(c.el.style.getPropertyValue('--war-dtp-motion')).toBe('600ms');
    expect(c.el.hasAttribute('data-open')).toBe(true);
  },
  'DATE-A18-F19': (c) => expect(c.el.hasAttribute('no-animation')).toBe(true),
  'DATE-A18-F20': async (c) => {
    await c.button('Toggle styles');
    expect(c.el.hasAttribute('unstyled')).toBe(false);
    expect(c.$('[part=panel]')).toBeTruthy();
  },
  'DATE-A18-F21': async (c) => {
    await c.button('List tokens');
    expect(c.log()).toContain('16 tokens, radius 8px');
  },
  'DATE-A18-F22': (c) => expect(c.el.getAttribute('color-scheme')).toBe('auto'),
  'DATE-A18-F23': (c) => {
    expect(c.el.getAttribute('dir')).toBe('rtl');
    expect(c.$(c.day('2024-03-11')).getAttribute('data-range')).toBe('start');
  },
  'DATE-A18-F24': (c) => {
    expect(c.text('[part=error]')).toBe('Pick another day.');
    expect(c.el.style.getPropertyValue('--war-dtp-invalid-color')).toBe(
      'darkorange',
    );
  },
  'DATE-A18-F25': token('--war-dtp-z', '5000'),
  'DATE-A17-F01': (c) =>
    expect(c.$('[part=panel]').getAttribute('data-variant')).toBe('mobile'),
  'DATE-A17-F02': attr('Simulate touch', 'data-pointer', 'coarse'),
  'DATE-A17-F03': attr('Force mobile', 'data-variant', 'mobile'),
  'DATE-A17-F04': sheetOpens,
  'DATE-A17-F05': async (c) => {
    await c.show();
    expect(c.$('dialog').getAttribute('data-presentation')).toBe('fullscreen');
  },
  'DATE-A17-F06': async (c) => {
    await c.pointer('[part=panel]', 'pointerdown', 200, 0);
    await c.pointer('[part=panel]', 'pointerup', 50, 5);
    expect(c.text('[part=title]')).toBe('April 2024');
  },
  'DATE-A17-F07': async (c) => {
    await c.button('Jump to November 2024');
    expect(c.el.scrollMode).toBe(true);
    // Only the selected month and its buffer are in the DOM.
    expect(c.text('.month-title')).toBe('February 2024');
    expect(c.el.shadowRoot!.querySelectorAll('.month').length).toBeLessThan(6);
  },
  'DATE-A17-F08': async (c) => {
    await c.show();
    await c.pointer('[part=grabber]', 'pointerdown', 0, 0);
    await c.pointer('[part=grabber]', 'pointerup', 0, 120);
    expect(c.el.open).toBe(false);
  },
  'DATE-A17-F09': async (c) => {
    await c.tap('[data-unit=day] [data-value="20"]');
    expect(c.el.getValue()).toBe('2024-03-20');
  },
  'DATE-A17-F10': (c) =>
    expect(c.all('[data-unit=month] [role=option]')).toHaveLength(36),
  'DATE-A17-F11': async (c) => {
    const order = () =>
      c.all('[part=wheel] [role=listbox]').map((l) => l.dataset['unit']);
    expect(order()).toEqual(['day', 'month', 'year']);
    await c.button('United States');
    expect(order()).toEqual(['month', 'day', 'year']);
  },
  'DATE-A17-F12': async (c) => {
    expect(c.$('input[part=input]').getAttribute('inputmode')).toBe('none');
    await c.tap('input[part=input]');
    expect(c.el.open).toBe(true);
  },
  'DATE-A17-F13': (c) =>
    expect(c.$('input[part=input]').getAttribute('inputmode')).toBe('numeric'),
  'DATE-A17-F14': (c) =>
    expect(c.$('input[part=input]').getAttribute('type')).toBe('date'),
  'DATE-A17-F15': async (c) => {
    expect(c.$('input[part=input]').getAttribute('type')).toBe('text');
    (c.el as unknown as { coarse: boolean }).coarse = true;
    await c.settle();
    expect(c.$('input[part=input]').getAttribute('type')).toBe('date');
  },
  'DATE-A17-F16': sheetOpens,
  'DATE-A17-F17': sheetOpens,
  'DATE-A17-F18': async (c) => {
    await c.show();
    await c.tap(c.day('2024-03-20'));
    expect(c.el.getValue()).toBe('2024-03-15');
    await c.tap('[part=confirm]');
    expect(c.el.getValue()).toBe('2024-03-20');
  },
  'DATE-A17-F19': async (c) => {
    await c.show();
    dispatchEvent(new PopStateEvent('popstate'));
    await c.settle();
    expect(c.el.open).toBe(false);
  },
  'DATE-A17-F20': async (c) => {
    await c.show();
    expect(document.documentElement.getAttribute('style')).toContain(
      'overflow',
    );
    c.el.hide();
    await c.settle();
  },
  'DATE-A17-F21': async (c) => {
    await c.pointer(c.day('2024-03-11'), 'pointerdown', 0, 0);
    await c.pointer(c.day('2024-03-14'), 'pointerup', 0, 0);
    expect(c.range()).toBe('2024-03-11..2024-03-14');
  },
  'DATE-A17-F22': async (c) => {
    await c.pointer('[part=panel]', 'pointerdown', 0, 0);
    await c.pointer('[part=panel]', 'pointerup', 10, 200);
    expect(c.text('[part=title]')).toBe('March 2024');
  },
  'DATE-A17-F23': (c) =>
    expect(c.el.getAttribute('data-variant')).toBe('mobile'),
  'DATE-A17-F24': (c) => expect(c.el.hasAttribute('no-animation')).toBe(true),
  'DATE-A17-F25': async (c) => {
    await c.tap('[part=title]');
    expect(c.$('[part=wheel]')).toBeTruthy();
    await c.tap('[part=title]');
    expect(c.$('[part=wheel]')).toBeNull();
  },
  'DATE-A17-F26': async (c) => {
    expect(c.$('[data-week-number]')).toBeTruthy();
    await c.button('Mobile');
    expect(c.$('[data-week-number]')).toBeNull();
    await c.button('Desktop');
    expect(c.$('[data-week-number]')).toBeTruthy();
  },
};

test.each(Object.entries(checks))(
  '%s works in its example',
  async (id, check) => {
    await check(await open(id));
  },
);
