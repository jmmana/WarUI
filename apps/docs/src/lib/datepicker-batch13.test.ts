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

test('A11-F15 week policy reject, clamp, include', async () => {
  const c = await open('DATE-A11-F15');
  const seen: string[] = [];
  c.el.addEventListener('war-week-select', (e) => {
    const d = (e as CustomEvent).detail as { rejected: boolean; dates: Date[] };
    seen.push(`${d.rejected}:${d.dates.length}`);
  });
  await c.tap(c.day('2024-03-19'));
  expect(seen.pop()).toBe('true:6');
  c.el.weekSelectionPolicy = 'clamp';
  await c.settle();
  await c.tap(c.day('2024-03-19'));
  expect(seen.pop()).toBe('false:6');
  c.el.weekSelectionPolicy = 'include';
  await c.settle();
  await c.tap(c.day('2024-03-19'));
  expect(seen.pop()).toBe('false:7');
});

test('A11-F16 week cell keyboard', async () => {
  const c = await open('DATE-A11-F16');
  const rows = c
    .all('[role=row]')
    .filter((r) => r.querySelector('[data-cell]'));
  const first = rows[1]!.querySelector<HTMLElement>('[data-cell]')!;
  first.focus();
  first.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowLeft',
      bubbles: true,
      composed: true,
    }),
  );
  const weeks = c.all('button[data-week-number]');
  expect(c.root.activeElement).toBe(weeks[1]);
  weeks[1]!.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
  );
  expect(c.root.activeElement).toBe(weeks[2]);
  weeks[2]!.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
  );
  await c.settle();
  const active = c.root.activeElement as HTMLElement;
  expect(active.hasAttribute('data-cell')).toBe(true);
});

test('A11-F21 52/53 week fiscal years', async () => {
  const c = await open('DATE-A11-F21');
  const years = c.el.getFiscalYears(6, 2020);
  expect(years.every((y) => y.weeks === 52 || y.weeks === 53)).toBe(true);
  expect(years.some((y) => y.weeks === 53)).toBe(true);
  for (const y of years) expect(new Date(y.end).getUTCDay()).toBe(6);
  const info = c.el.getFiscalInfo('2024-03-15')!;
  expect(info.fiscalYear).toBe(2025);
  expect(info.start).toBe('2024-02-04');
});

test('A11-F22 fiscal periods and period selection', async () => {
  const c = await open('DATE-A11-F22');
  expect(c.el.selectFiscalPeriod(2025, 2)).toBe(true);
  await c.settle();
  expect(c.range()).toBe('2024-03-03..2024-03-30');
  c.el.fiscalPeriodPattern = '5-4-4';
  expect(c.el.getFiscalInfo('2024-03-15')!.period).toBe(2);
  expect(c.all('[data-fiscal-boundary]').length).toBeGreaterThan(0);
});

test('A14-F09 range preview event and previewOnFocus', async () => {
  const c = await open('DATE-A14-F09');
  const seen: { backward: boolean; source: string }[] = [];
  c.el.addEventListener('war-range-preview', (e) =>
    seen.push(
      (e as CustomEvent).detail as { backward: boolean; source: string },
    ),
  );
  c.$(c.day('2024-03-18')).dispatchEvent(new MouseEvent('mouseenter'));
  c.$(c.day('2024-03-05')).dispatchEvent(new MouseEvent('mouseenter'));
  expect(seen.map((s) => s.backward)).toEqual([false, true]);
  c.el.previewOnFocus = false;
  await c.settle();
  c.$(c.day('2024-03-20')).dispatchEvent(new FocusEvent('focus'));
  expect(seen).toHaveLength(2);
  c.el.previewOnFocus = true;
  await c.settle();
  c.$(c.day('2024-03-20')).dispatchEvent(new FocusEvent('focus'));
  expect(seen[2]!.source).toBe('focus');
});

test('A14-F10 logical padding token and edge overlay', async () => {
  const c = await open('DATE-A14-F10');
  await c.button('Pad inline-start');
  expect(
    c.el.style.getPropertyValue('--war-dp-cell-padding-inline-start'),
  ).toBe('0.5rem');
  await c.button('Toggle edges');
  expect(c.el.hasAttribute('data-debug-edges')).toBe(true);
  const css = (
    customElements.get('war-date-time-picker') as unknown as { styles: unknown }
  ).styles;
  expect(JSON.stringify(css) + String(css)).not.toMatch(
    /(margin|padding)-(left|right)/,
  );
});

test('A07-F20 endpoint times and duration limits', async () => {
  const c = await open('DATE-A07-F20');
  const setTime = (w: string, v: string) =>
    (
      c.el as unknown as { setRangeTime: (a: string, b: string) => void }
    ).setRangeTime(w, v);
  expect(c.el.getRangeDateTimes()).toEqual({
    start: '2024-05-03T10:00',
    end: '2024-05-07T18:00',
  });
  await c.button('Edit end');
  expect(c.el.activeEndpoint).toBe('end');
  expect(c.log()).toContain('endpoint end');
  c.el.setRange('2024-05-03', '2024-05-03');
  setTime('end', '10:30');
  await c.settle();
  expect(c.log()).toContain('invalid min-duration');
  setTime('end', '12:00');
  await c.settle();
  expect(c.log()).not.toContain('invalid order');
});

test('A11-F25 week settings across panels', async () => {
  const c = await open('DATE-A11-F25');
  const grids = c.all('[role=grid]');
  expect(grids).toHaveLength(2);
  const heads = grids.map(
    (g) => g.querySelectorAll('[role=columnheader]').length,
  );
  expect(heads[0]).toBe(heads[1]);
  expect(c.range()).toBe('2024-03-25..2024-04-10');
  expect(c.all('[data-range]').length).toBeGreaterThan(10);
});

test('A04-F20 navigation placement', async () => {
  const c = await open('DATE-A04-F20');
  const arrows = () => c.all('[data-panel-nav]').map((b) => b.dataset.panelNav);
  expect(arrows()).toEqual(['previous', 'next']);
  const before = c.text('[part=title]');
  await c.tap('[data-panel-nav=next]');
  expect(c.text('[part=title]')).not.toBe(before);
  await c.button('each');
  expect(arrows()).toHaveLength(6);
  await c.button('toolbar');
  expect(arrows()).toHaveLength(0);
});
