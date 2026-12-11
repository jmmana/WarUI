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

const dial = (el: WarDateTimePicker, x: number, y: number) => {
  const svg = el.shadowRoot!.querySelector('svg.dial')!;
  const fire = (name: string) =>
    svg.dispatchEvent(
      new PointerEvent(name, { bubbles: true, clientX: x, clientY: y }),
    );
  fire('pointerdown');
  fire('pointerup');
};

test('DATE-A07-F12 clock dial picks hour then minute', async () => {
  const { el, root, settle, input } = await open('DATE-A07-F12');
  const marks = root.querySelectorAll('.dial-mark');
  expect(marks.length).toBe(24);
  dial(el, 0.9, 0.5);
  await settle();
  expect(input()).toContain(' 03:00');
  expect(root.querySelector('.dial')!.getAttribute('data-view')).toBe(
    'minutes',
  );
  dial(el, 0.5, 0.9);
  await settle();
  expect(input()).toContain(' 03:30');
});

test('DATE-A07-F12 inner ring is 12 to 23', async () => {
  const { el, root, settle, input } = await open('DATE-A07-F12');
  (root.querySelector('.clock-tab') as HTMLElement).click();
  await settle();
  dial(el, 0.7, 0.5);
  await settle();
  expect(input()).toContain(' 15:');
});

test('DATE-A07-F19 time range respects duration rules', async () => {
  const { el, root, settle } = await open('DATE-A07-F19');
  const col = (n: string) => [
    ...root.querySelectorAll<HTMLButtonElement>(
      `[part="time-range-${n}"] button`,
    ),
  ];
  const by = (n: string, t: string) =>
    col(n).find((b) => b.textContent!.trim() === t)!;
  expect(root.querySelector('.range-summary')!.textContent).toBe(
    '09:00 – 17:30',
  );
  expect(by('end', '08:30').disabled).toBe(true);
  expect(by('end', '09:00').disabled).toBe(true);
  expect(by('end', '09:30').disabled).toBe(false);
  el.maxDuration = 60;
  await settle();
  expect(by('end', '12:00').disabled).toBe(true);
  by('end', '10:00').click();
  await settle();
  expect(root.querySelector('.range-summary')!.textContent).toBe(
    '09:00 – 10:00',
  );
  el.allowOvernight = true;
  el.maxDuration = undefined;
  await settle();
  expect(by('end', '08:30').disabled).toBe(false);
});

test('DATE-A04-F22 / A17-F07 render a virtual month window', async () => {
  for (const id of ['DATE-A04-F22', 'DATE-A17-F07']) {
    const { el, root, settle } = await open(id);
    const months = () => [
      ...root.querySelectorAll<HTMLElement>('.scroll-month'),
    ];
    expect(months().length).toBeGreaterThan(2);
    expect(months().length).toBeLessThan(20);
    expect(months().some((m) => m.dataset.month === '2024-03')).toBe(true);
    const seen: string[] = [];
    el.addEventListener('war-visible-range-change', (e) => {
      seen.push((e as CustomEvent<{ start: string }>).detail.start);
    });
    (el as unknown as { scrollToDate(d: string): void }).scrollToDate(
      '2025-01-15',
    );
    const list = root.querySelector<HTMLElement>('.scroll-list')!;
    // jsdom has no layout, so move the list the way a finished smooth scroll would.
    list.scrollTop = (600 + 10) * 288;
    list.dispatchEvent(new Event('scroll'));
    await settle();
    expect(seen.at(-1)).toBe('2025-01');
    expect(months().some((m) => m.dataset.month === '2025-01')).toBe(true);
    expect(root.querySelector('.scroll-title')).not.toBeNull();
  }
});

test('DATE-A04-F23 virtualization mounts few months, off mounts many', async () => {
  const { el, root, settle } = await open('DATE-A04-F23');
  const n = () => root.querySelectorAll('.scroll-month').length;
  expect(n()).toBeLessThan(20);
  el.virtualization = false;
  await settle();
  expect(n()).toBe(240);
});

test('DATE-A21-F22 typed listener sees previousValue', async () => {
  const { el, tap, root } = await open('DATE-A21-F22');
  const seen: unknown[] = [];
  el.addEventListener('war-value-change', (event) => {
    seen.push(event.detail.previousValue);
  });
  await tap('[data-day="2024-03-20"]');
  expect(seen.length).toBe(1);
  expect(root.host.parentElement!.textContent).toContain(
    'WarDateTimePickerEventMap',
  );
});

test('DATE-A13 calendars render the grid in the chosen calendar', async () => {
  const cases: [string, string, RegExp][] = [
    ['DATE-A13-F01', 'gregory', /2025/],
    ['DATE-A13-F02', 'buddhist', /2568/],
    ['DATE-A13-F04', 'persian', /1403|1404/],
    ['DATE-A13-F06', 'hebrew', /57\d\d/],
  ];
  for (const [id, calendar, title] of cases) {
    const { el, root } = await open(id);
    expect(el.calendar).toBe(calendar);
    const header = root.querySelector(
      '.scroll-title, [part="title"], [part="header"]',
    );
    expect((header ?? root).textContent).toMatch(title);
  }
});

test('DATE-A13-F11 typed Persian date resolves, impossible day is rejected', async () => {
  const { el, type, input, settle } = await open('DATE-A13-F11');
  const invalid: unknown[] = [];
  el.addEventListener('war-invalid', (e) => {
    invalid.push((e as CustomEvent).detail);
  });
  await type('1404/01/01');
  expect(
    String((el as unknown as { getValue(): unknown }).getValue()),
  ).toContain('2025-03-21');
  await type('1404/07/31');
  await settle();
  expect(invalid.length).toBeGreaterThan(0);
  expect(input()).toBe('1404/07/31');
});

test('DATE-A13-F12 constraints hold in another calendar', async () => {
  const { root, el } = await open('DATE-A13-F12');
  const cell = (iso: string) =>
    root.querySelector<HTMLButtonElement>(`[data-day="${iso}"]`);
  expect(cell('2025-03-21')?.getAttribute('aria-disabled')).toBe('true');
  expect(cell('2025-03-05')?.disabled).toBe(true);
  expect(el.calendar).toBe('persian');
});
