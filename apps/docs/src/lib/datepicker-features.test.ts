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
const enter = async (c: Ctx, value: string) => {
  const field = c.$('input[part=input]') as HTMLInputElement;
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  await press(c, 'Enter');
};
const value = (c: Ctx) => c.el.getValue();
const click =
  (label: string, expected: unknown): Check =>
  async (c) => {
    await c.button(label);
    expect(value(c)).toEqual(expected);
  };
const typed =
  (text: string, expected: unknown): Check =>
  async (c) => {
    await c.type(text);
    expect(value(c)).toEqual(expected);
  };
const sent = (c: Ctx) => c.target.querySelector('[data-sent]')!.textContent;
const submitted = (c: Ctx) =>
  (c.el as unknown as { fake: { value: unknown } }).fake.value;
const submit = async (c: Ctx) => {
  c.target.querySelector<HTMLElement>('button[type=submit]')!.click();
  await c.settle();
};

const checks: Record<string, Check> = {
  'DATE-A01-F01': async (c) => {
    await c.button('Change defaultValue');
    expect(value(c)).toBe('2024-03-15');
  },
  'DATE-A01-F02': async (c) => {
    await c.tap('[data-day="2024-03-18"]');
    expect(c.el.value).toBe('2024-03-18');
    await c.button('Set from host');
    expect(value(c)).toBe('2024-03-01');
  },
  'DATE-A01-F03': async (c) => {
    await c.tap('[part=clear]');
    expect(value(c)).toBeNull();
    expect(c.root.querySelector('[part=clear]')).toBeNull();
  },
  'DATE-A01-F04': async (c) => {
    expect(value(c)).toEqual(new Date(Date.UTC(2024, 2, 15)));
    await c.button('Set an Invalid Date');
    expect(c.log()).toContain('invalid');
  },
  'DATE-A01-F05': async (c) => {
    await c.button('Set 2024-03-20');
    expect(value(c)).toBe('2024-03-20');
    await c.button('Set with offset');
    expect(value(c)).toBe('2024-03-21');
  },
  'DATE-A01-F06': async (c) => {
    expect(c.input()).toBe('2024-03-15');
    await c.tap('[data-day="2024-03-16"]');
    expect(value(c)).toBe(1710547200);
  },
  'DATE-A01-F07': async (c) => {
    await c.tap('[data-day="2024-03-18"]');
    expect(c.log()).toContain(
      '"source":"selection","previousValue":"2024-03-15","formatted":"2024-03-18","valid":true',
    );
  },
  'DATE-A01-F08': async (c) => {
    await c.button('setValue');
    expect(value(c)).toBe('2024-03-22');
    await c.button('setValue silent');
    expect(c.log()).not.toContain('"value":"2024-03-23"');
    await c.button('clear');
    expect(value(c)).toBeNull();
  },
  'DATE-A01-F09': async (c) => {
    await c.button('Emit epoch');
    expect(value(c)).toBe(1710460800000);
    await c.button('Emit date');
    expect(value(c)).toEqual(new Date(1710460800000));
  },
  'DATE-A01-F10': async (c) => {
    expect(value(c)).toBe('15.03.2024');
    expect(c.input()).toBe('2024-03-15');
    await c.tap('[data-day="2024-03-18"]');
    expect(value(c)).toBe('18.03.2024');
  },
  'DATE-A01-F11': async (c) => {
    await c.button('Pacific/Kiritimati');
    expect(c.input()).toBe('2024-03-15');
    await c.button('Pacific/Pago_Pago');
    expect(c.input()).toBe('2024-03-15');
  },
  'DATE-A01-F13': async (c) => {
    expect(c.input()).toBe('2024-03-15');
    await c.button('Asia/Tokyo');
    expect(c.input()).toBe('2024-03-16');
  },
  'DATE-A01-F14': async (c) => {
    await c.button('Mutate the Date I read');
    expect(c.input()).toBe('2024-03-15');
  },
  'DATE-A01-F15': async (c) => {
    await c.button('Same day, other shape');
    expect(c.log()).not.toContain('value-change');
    await c.button('Next day');
    expect(value(c)).toBe('2024-03-16');
  },
  'DATE-A01-F16': async (c) => {
    await c.button('Same month');
    expect(c.log()).not.toContain('value-change');
    await c.button('Next month');
    expect(value(c)).toBe('2024-04-02');
  },
  'DATE-A01-F17': async (c) => {
    await c.type('2024-02-30');
    expect(c.input()).toBe('2024-02-30');
    expect(c.log()).toContain('impossible-date');
  },
  'DATE-A01-F18': async (c) => {
    await c.button('Report segments');
    expect(c.log()).toContain('complete=false');
  },
  'DATE-A01-F19': async (c) => {
    const field = c.$('input[part=input]') as HTMLInputElement;
    field.value = '2024-03-20';
    field.dispatchEvent(new Event('input'));
    await c.settle();
    expect(value(c)).toBe('2024-03-15');
    await press(c, 'Enter');
    expect(value(c)).toBe('2024-03-20');
  },
  'DATE-A01-F20': async (c) => {
    await submit(c);
    expect(sent(c)).toContain('sent:');
    expect(submitted(c)).toBe('2024-03-15');
  },
  'DATE-A01-F21': async (c) => {
    await c.tap('[data-day="2024-03-18"]');
    c.el.formResetCallback();
    await c.settle();
    expect(value(c)).toBe('2024-03-15');
  },
  'DATE-A01-F25': click('Set value property', '2024-03-29'),
  'DATE-A01-F26': async (c) => {
    await c.button('Switch to controlled');
    expect(c.log()).toContain('warning:');
  },
  'DATE-A01-F27': async (c) => {
    expect(c.input()).toBe('2024-03-15');
    await c.tap('[data-day="2024-03-18"]');
    expect(value(c)).toEqual({ y: 2024, m: 3, d: 18 });
  },
  'DATE-A02-F01': typed('03/20/2024', '2024-03-20'),
  'DATE-A02-F02': async (c) => {
    const field = () => c.$('input[part=input]') as HTMLInputElement;
    await c.button('en-US');
    expect(field().placeholder.toLowerCase()).toContain('m/d');
    await c.button('de-DE');
    expect(field().placeholder).toContain('.');
  },
  'DATE-A02-F03': async (c) => {
    await enter(c, '2024-03-20');
    expect(value(c)).toBe('2024-03-20');
  },
  'DATE-A02-F04': async (c) => {
    await c.tap('[part=clear]');
    expect(value(c)).toBeNull();
    expect(c.log()).toContain('cleared');
  },
  'DATE-A02-F05': async (c) => {
    c.$('input[part=input]').dispatchEvent(new FocusEvent('focus'));
    await c.settle();
    expect(c.el.open).toBe(true);
  },
  'DATE-A02-F06': async (c) => {
    await c.type('0320x2024');
    expect(c.input()).toBe('03/20/2024');
    expect(value(c)).toBe('2024-03-20');
  },
  'DATE-A02-F07': (c) => expect(c.all('[part~=segment]')).toHaveLength(3),
  'DATE-A02-F08': async (c) => {
    c.el.focusSegment('day');
    await c.settle();
    await press(c, 'PageUp');
    expect(c.el.partialState.day).toBe(22);
  },
  'DATE-A02-F09': async (c) => {
    await c.type('2024/3/5');
    expect(c.log()).toContain('parse-error');
    await c.type('2024-03-05');
    expect(value(c)).toBe('2024-03-05');
  },
  'DATE-A02-F10': async (c) => {
    for (const text of ['3.20.2024', 'March 21, 2024', 'Fri 22 mar 2024']) {
      await c.type(text);
      expect(c.log()).toContain('lenient');
    }
    expect(value(c)).toBe('2024-03-22');
  },
  'DATE-A02-F11': async (c) => {
    await c.type('20.03.2024');
    expect(c.log()).toContain('dd.MM.yyyy');
    await c.type('20240321');
    expect(value(c)).toBe('2024-03-21');
  },
  'DATE-A02-F12': async (c) => {
    await c.type('03/05/24');
    expect(value(c)).toBe('2024-03-05');
    await c.type('03/05/75');
    expect(value(c)).toBe('1975-03-05');
  },
  'DATE-A02-F13': async (c) => {
    await c.type('20');
    expect(value(c)).toBe('2024-03-20');
    await c.type('4/2');
    expect(value(c)).toBe('2024-04-02');
  },
  'DATE-A02-F14': async (c) => {
    await c.button('Paste " 20.03.2024 "');
    expect(value(c)).toBe('2024-03-20');
    await c.button('Paste "soon"');
    expect(c.log()).toContain('paste-rejected');
  },
  'DATE-A02-F15': async (c) => {
    await c.type('31/31');
    expect(c.text('[part=error]')).toContain('Enter a date');
  },
  'DATE-A02-F16': async (c) => {
    await c.type('2024-04-15');
    expect(value(c)).toBe('2024-03-15');
    await c.type('2024-03-20');
    expect(c.text('[part=error]')).toBeTruthy();
    await c.type('2024-03-21');
    expect(value(c)).toBe('2024-03-21');
  },
  'DATE-A02-F17': async (c) => {
    const field = c.$('input[part=input]') as HTMLInputElement;
    field.value = '2024-03-2';
    field.dispatchEvent(new Event('input'));
    await c.settle();
    await press(c, 'Escape');
    expect(c.input()).toBe('2024-03-15');
  },
  'DATE-A02-F18': async (c) => {
    const field = () => c.$('input[part=input]') as HTMLInputElement;
    expect(field().readOnly).toBe(true);
    expect(c.root.querySelector('[part=clear]')).toBeNull();
    await c.button('Toggle disabled');
    expect(field().disabled).toBe(true);
  },
  'DATE-A02-F19': async (c) => {
    await c.type('+3d');
    expect(value(c)).toBe('2024-03-18');
    await c.type('tomorrow');
    expect(value(c)).toBe('2024-03-16');
  },
  'DATE-A02-F20': typed('d79', '2024-03-19'),
  'DATE-A02-F21': async (c) => {
    expect(c.input()).toMatch(/[\u0660-\u0669]/);
    await c.type('2024-03-20');
    expect(value(c)).toBe('2024-03-20');
  },
  'DATE-A02-F22': (c) => {
    expect(c.el.dir).toBe('rtl');
    expect(c.all('[part~=segment]')).toHaveLength(3);
  },
  'DATE-A02-F23': async (c) => {
    const field = c.$('input[part=input]') as HTMLInputElement;
    expect(field.getAttribute('enterkeyhint')).toBe('done');
    expect(field.getAttribute('inputmode')).toBe('numeric');
    field.value = '2024-03-2';
    field.dispatchEvent(new InputEvent('input', { isComposing: true }));
    await c.settle();
    expect(c.log()).not.toContain('input-change');
  },
  'DATE-A02-F24': async (c) => {
    expect(submitted(c)).toBe('2024-03-15');
  },
  'DATE-A02-F25': async (c) => {
    await c.button('parseDate("2024-03-25")');
    expect(c.log()).toContain('2024-03-25');
    await c.button('getInputText');
    expect(c.log()).toContain('text 2024-03-15');
  },
  'DATE-A02-F26': async (c) => {
    const field = c.$('input[part=input]') as HTMLInputElement;
    field.value = '2024-03-20';
    field.dispatchEvent(new Event('input'));
    await c.settle();
    expect(c.text('[part=parse-preview]')).toBeTruthy();
  },
};

test.each(Object.keys(checks))('%s works', async (id) => {
  await checks[id]!(await open(id));
});
