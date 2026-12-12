/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';
import {
  WarTimePickerRange,
  formatRangeDuration,
  type WarTimePickerRangeOptions,
} from './time-range.js';

async function picker(
  props: Partial<WarDateTimePicker> = {},
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  Object.assign(el, {
    timeZone: 'UTC',
    mode: 'time',
    valueType: 'plain-time',
    hourCycle: 'h23',
    display: 'inline',
    showInput: true,
    timeView: 'list',
    listInterval: 30,
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
async function pair(
  options: WarTimePickerRangeOptions = {},
  props: Partial<WarDateTimePicker> = {},
) {
  const start = await picker({ label: 'Start', ...props });
  const end = await picker({ label: 'End', ...props });
  const range = new WarTimePickerRange(start, end, options);
  const log: { name: string; detail: any }[] = [];
  for (const name of [
    'range-change',
    'range-commit',
    'constraint-violation',
    'range-swap',
    'preset-select',
    'start-change',
    'end-change',
    'validity-change',
    'announce',
    'keyboard-command',
    'values-change',
  ])
    range.addEventListener(name, (e) =>
      log.push({ name, detail: (e as CustomEvent).detail }),
    );
  const names = () => log.map((l) => l.name);
  const slots = (el: WarDateTimePicker) => [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>('[data-slot]'),
  ];
  const off = (el: WarDateTimePicker) =>
    slots(el)
      .filter((s) => s.hasAttribute('disabled'))
      .map((s) => s.dataset['slot']!);
  const pick = async (el: WarDateTimePicker, time: string) => {
    el.shadowRoot!.querySelector<HTMLElement>(`[data-slot="${time}"]`)!.click();
    await el.updateComplete;
  };
  return { start, end, range, log, names, slots, off, pick };
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const tick = async (...els: WarDateTimePicker[]) => {
  await wait(5);
  for (const e of els) await e.updateComplete;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('TIME-A06-F01 basic range', () => {
  it('reports start and end, nulls while incomplete, and focuses the end', async () => {
    const x = await pair({});
    let focused = false;
    x.end.focus = () => {
      focused = true;
    };
    await x.pick(x.start, '09:00');
    expect(x.range.getValue()).toEqual({
      start: '09:00',
      end: null,
      endDayOffset: 0,
    });
    expect(focused).toBe(true);
    await x.pick(x.end, '10:00');
    expect(x.range.getValue()).toEqual({
      start: '09:00',
      end: '10:00',
      endDayOffset: 0,
    });
    expect(x.names()).toContain('range-change');
    expect(x.start.getAttribute('aria-label') ?? x.start.label).not.toBe(
      x.end.label,
    );
  });
  it('setting values from outside does not look like user changes', async () => {
    const x = await pair({});
    x.range.setRange('09:00', '10:00');
    await tick(x.start, x.end);
    expect(
      x.log
        .filter((l) => l.name === 'range-change')
        .every((l) => l.detail.source === 'api'),
    ).toBe(true);
    expect(x.start.getTimeMinutes()).toBe(540);
  });
});

describe('TIME-A06-F02 linked constraints', () => {
  it('disables earlier ends, rejects typed ones and honours allowEqualStartEnd', async () => {
    const x = await pair({ allowEqualStartEnd: false });
    await x.pick(x.start, '10:00');
    await x.end.updateComplete;
    expect(x.off(x.end)).toContain('09:30');
    expect(x.off(x.end)).toContain('10:00');
    expect(x.off(x.end)).not.toContain('10:30');
    x.end.setValue('08:00');
    await tick(x.end);
    expect(
      x.log.some(
        (l) =>
          l.name === 'constraint-violation' &&
          l.detail.reason === 'endBeforeStart',
      ),
    ).toBe(true);
    expect(x.range.getValue().end).toBeNull();
  });
  it('clears an end that a later start would pass, and ORs with isTimeDisabled', async () => {
    const x = await pair({});
    x.range.setRange('09:00', '10:00');
    x.range.setStart('11:00');
    expect(x.range.getValue().end).toBeNull();
    expect(
      x.names().filter((n) => n === 'range-change').length,
    ).toBeGreaterThan(1);
    expect(typeof x.end.isTimeDisabled).toBe('function');
  });
});

describe('TIME-A06-F03 window bounds', () => {
  it('intersects per-segment bounds with the global window', async () => {
    const x = await pair({
      minTime: '08:00',
      maxTime: '18:00',
      startMinTime: '07:00',
      startMaxTime: '12:00',
      endMinTime: '09:00',
    });
    await x.start.updateComplete;
    expect(x.off(x.start)).toContain('07:30');
    expect(x.off(x.start)).toContain('12:30');
    expect(x.off(x.start)).not.toContain('08:00');
    expect(x.off(x.end)).toContain('08:30');
    expect(x.off(x.end)).not.toContain('09:00');
    expect(x.range.setStart('06:00').error).toBe('outOfBounds');
  });
  it('rejects typed out-of-window values and invalidates after the bounds change', async () => {
    const x = await pair({ minTime: '08:00', maxTime: '18:00' });
    x.start.setValue('07:00');
    await tick(x.start);
    expect(x.log.some((l) => l.detail?.reason === 'outOfBounds')).toBe(true);
    x.range.setRange('09:00', '10:00');
    x.range.options.minTime = '09:30';
    expect(x.range.validity().outOfBounds).toBe(true);
  });
});

describe('TIME-A06-F04 / F05 durations', () => {
  it('enforces the minimum, in minutes or ISO', async () => {
    const x = await pair({ minDuration: 'PT1H' });
    await x.pick(x.start, '09:00');
    await x.end.updateComplete;
    expect(x.off(x.end)).toContain('09:30');
    expect(x.off(x.end)).not.toContain('10:00');
    x.end.setValue('09:30');
    await tick(x.end);
    expect(x.log.some((l) => l.detail?.reason === 'belowMinDuration')).toBe(
      true,
    );
    const zero = await pair({ minDuration: 0 });
    zero.range.setStart('09:00');
    expect(zero.range.endProblem(8 * 60)).toBe('endBeforeStart');
  });
  it('enforces the maximum and warns on an invalid pair', async () => {
    const x = await pair({ maxDuration: 120 });
    x.range.setStart('09:00');
    expect(x.range.endProblem(12 * 60)).toBe('aboveMaxDuration');
    expect(x.range.setEnd('12:00').ok).toBe(false);
    const original = console.warn;
    const seen: string[] = [];
    console.warn = (m: unknown) => seen.push(String(m));
    await pair({ minDuration: 120, maxDuration: 60 });
    console.warn = original;
    expect(seen).toHaveLength(1);
  });
});

describe('TIME-A06-F06 / F07 duration display', () => {
  it('has text only when both ends are set, per option too', async () => {
    const x = await pair({ showOptionDuration: true, durationFormat: 'short' });
    expect(x.range.durationText()).toBe('');
    x.range.setStart('09:00');
    await tick(x.end);
    expect(
      x.end.shadowRoot!.querySelector('[data-slot="10:30"]')!.textContent,
    ).toContain('1h 30m');
    x.range.setEnd('11:00');
    expect(x.range.durationText()).toBe('2h');
    const custom = await pair({
      renderDuration: (c) => `${c.start}-${c.end}: ${c.minutes}`,
    });
    custom.range.setRange('09:00', '10:00');
    expect(custom.range.durationText()).toBe('09:00-10:00: 60');
  });
  it('formats short, long, clock, decimal and iso', () => {
    expect(formatRangeDuration(90, 'short', 'en')).toBe('1h 30m');
    expect(formatRangeDuration(90, 'long', 'en')).toBe('1 hour 30 minutes');
    expect(formatRangeDuration(90, 'clock')).toBe('1:30');
    expect(formatRangeDuration(135, 'decimal', 'en', 1)).toBe('2.3 hr');
    expect(formatRangeDuration(135, 'decimal', 'de', 1)).toContain('2,3');
    expect(formatRangeDuration(90, 'iso', 'de')).toBe('PT1H30M');
    expect(formatRangeDuration(90, 'long', 'de')).toContain('Stunde');
  });
});

describe('TIME-A06-F08 default duration', () => {
  it('fills the end from the start and respects constraints', async () => {
    const x = await pair({ defaultDuration: 'PT1H', maxTime: '17:00' });
    await x.pick(x.start, '09:00');
    expect(x.range.getValue().end).toBe('10:00');
    const late = await pair({ defaultDuration: 120, maxTime: '17:00' });
    await late.pick(late.start, '16:00');
    expect(late.range.getValue().end).toBeNull();
  });
  it('preserves the duration when the start moves, including after a manual end edit', async () => {
    const x = await pair({
      defaultDuration: 60,
      preserveDurationOnStartChange: true,
    });
    await x.pick(x.start, '09:00');
    await x.pick(x.end, '11:00');
    await x.pick(x.start, '13:00');
    expect(x.range.getValue()).toMatchObject({ start: '13:00', end: '15:00' });
  });
});

describe('TIME-A06-F09 overnight', () => {
  it('accepts end before start with a day offset and overnight duration', async () => {
    const x = await pair({
      allowOvernight: true,
      minTime: '20:00',
      maxTime: '04:00',
    });
    expect(x.range.setRange('22:00', '02:00').value?.endDayOffset).toBe(1);
    expect(x.range.getDuration()).toBe(240);
    const limited = await pair({ allowOvernight: true, maxDuration: 180 });
    expect(limited.range.setRange('22:00', '02:00').ok).toBe(false);
    expect(limited.range.setRange('22:00', '00:30').ok).toBe(true);
    expect(limited.range.getValue().endDayOffset).toBe(1);
  });
});

describe('TIME-A06-F10 swap', () => {
  it('swaps on commit and reports original and corrected values', async () => {
    const x = await pair({ linkedConstraints: false, swapBehavior: 'swap' });
    x.range.setStart('11:00');
    x.end.setValue('09:00');
    await tick(x.end);
    expect(x.range.getValue()).toMatchObject({ start: '09:00', end: '11:00' });
    const swap = x.log.find((l) => l.name === 'range-swap')!;
    expect(swap.detail.original).toMatchObject({
      start: '11:00',
      end: '09:00',
    });
    expect(x.names().indexOf('range-swap')).toBeLessThan(
      x.names().lastIndexOf('range-change'),
    );
  });
  it('invalid marks the range, overnight needs allowOvernight', async () => {
    const x = await pair({ linkedConstraints: false, swapBehavior: 'invalid' });
    x.range.setStart('11:00');
    x.end.setValue('09:00');
    await tick(x.end);
    expect(x.range.validity().custom).toBe(true);
    expect(x.range.errorMessage()).not.toBe('');
    const original = console.warn;
    const seen: string[] = [];
    console.warn = (m: unknown) => seen.push(String(m));
    const y = await pair({
      linkedConstraints: false,
      swapBehavior: 'overnight',
    });
    y.range.setStart('11:00');
    y.end.setValue('09:00');
    await tick(y.end);
    console.warn = original;
    expect(seen.some((m) => m.includes('overnight'))).toBe(true);
  });
});

describe('TIME-A06-F11 / F12 presets', () => {
  it('applies a preset in one change, marks it active and disables disallowed ones', async () => {
    const x = await pair({ maxTime: '17:00' });
    const host = document.createElement('div');
    document.body.append(host);
    x.range.renderPresets(host);
    expect(
      host.querySelector<HTMLButtonElement>('[data-preset=evening]')!.disabled,
    ).toBe(true);
    host.querySelector<HTMLButtonElement>('[data-preset=morning]')!.click();
    expect(x.log.filter((l) => l.name === 'range-change')).toHaveLength(1);
    expect(x.log.find((l) => l.name === 'preset-select')!.detail.id).toBe(
      'morning',
    );
    expect(
      host.querySelector('[data-preset=morning]')!.getAttribute('aria-pressed'),
    ).toBe('true');
    expect(x.range.getValue()).toMatchObject({ start: '06:00', end: '12:00' });
  });
  it('supports dynamic presets, snaps to the step, labels and descriptions', async () => {
    const x = await pair(
      {
        now: () => new Date(Date.UTC(2024, 0, 1, 10, 7)),
        presets: [
          {
            id: 'next',
            label: 'Next hour',
            description: 'From now',
            resolve: (n) => ({
              start: `${String(n.getUTCHours()).padStart(2, '0')}:${String(n.getUTCMinutes()).padStart(2, '0')}`,
              end: '12:00',
            }),
          },
        ],
        messages: { 'preset.next': 'Siguiente' },
      },
      { minuteStep: 15 },
    );
    const host = document.createElement('div');
    document.body.append(host);
    x.range.renderPresets(host);
    const button = host.querySelector('[data-preset=next]')!;
    expect(button.textContent).toBe('Siguiente');
    expect(
      document.getElementById(button.getAttribute('aria-describedby')!)!
        .textContent,
    ).toBe('From now');
    x.range.applyPreset('next');
    expect(x.range.getValue().start).toBe('10:00');
  });
});

describe('TIME-A06-F13 / F14 multiple times', () => {
  it('toggles, sorts, keeps chips with remove buttons and marks the listbox multiselectable', async () => {
    const el = await picker();
    const range = new WarTimePickerRange(el, undefined, { mode: 'multiple' });
    el.shadowRoot!.querySelector<HTMLElement>('[data-slot="14:00"]')!.click();
    el.shadowRoot!.querySelector<HTMLElement>('[data-slot="08:00"]')!.click();
    await el.updateComplete;
    expect(range.getValues()).toEqual(['08:00', '14:00']);
    expect(
      el
        .shadowRoot!.querySelector('[role=listbox]')!
        .getAttribute('aria-multiselectable'),
    ).toBe('true');
    expect(
      el
        .shadowRoot!.querySelector('[data-slot="08:00"]')!
        .getAttribute('aria-selected'),
    ).toBe('true');
    el.shadowRoot!.querySelector<HTMLElement>('[data-slot="14:00"]')!.click();
    expect(range.getValues()).toEqual(['08:00']);
    const host = document.createElement('div');
    range.renderChips(host, (t) => `${t} AM`);
    expect(host.querySelector('button')!.getAttribute('aria-label')).toBe(
      'Remove 08:00 AM',
    );
    const dup = new WarTimePickerRange(await picker(), undefined, {
      mode: 'multiple',
      allowDuplicates: true,
    });
    dup.addTime('09:00');
    dup.addTime('09:00');
    expect(dup.getValues()).toEqual(['09:00', '09:00']);
  });
  it('limits selections and spacing, with reasons and a minSelections flag', async () => {
    const el = await picker();
    const range = new WarTimePickerRange(el, undefined, {
      mode: 'multiple',
      maxSelections: 2,
      minGap: 60,
      minSelections: 2,
    });
    range.addTime('09:00');
    await el.updateComplete;
    const disabled = [...el.shadowRoot!.querySelectorAll('[data-slot]')]
      .filter((s) => s.hasAttribute('disabled'))
      .map((s) => (s as HTMLElement).dataset['slot']);
    expect(disabled).toContain('09:30');
    expect(disabled).not.toContain('10:00');
    expect(range.reasonFor('09:30')).toBe('minGap');
    range.addTime('11:00');
    expect(range.reasonFor('13:00')).toBe('maxSelections');
    expect(range.addTime('13:00').error).toBe('maxSelections');
    expect(range.removeTime('11:00').ok).toBe(true);
    expect(range.belowMinSelections).toBe(true);
  });
});

describe('TIME-A06-F15 highlight', () => {
  it('marks the range and previews on hover', async () => {
    const x = await pair({ highlightRange: true });
    x.range.setRange('09:00', '10:30');
    await tick(x.end);
    const marks = x
      .slots(x.end)
      .map((s) => [s.dataset['slot'], s.dataset['range']])
      .filter(([, r]) => r);
    expect(marks).toEqual([
      ['09:00', 'start'],
      ['09:30', 'in'],
      ['10:00', 'in'],
      ['10:30', 'end'],
    ]);
    const y = await pair({ highlightRange: true });
    y.range.setStart('09:00');
    y.end
      .shadowRoot!.querySelector<HTMLElement>('[data-slot="11:00"]')!
      .dispatchEvent(new Event('pointerenter'));
    await y.end.updateComplete;
    expect(
      y.end
        .shadowRoot!.querySelector('[data-slot="10:00"]')!
        .getAttribute('data-range'),
    ).toBe('in');
    expect(
      y.end
        .shadowRoot!.querySelector('[data-slot="09:00"]')!
        .getAttribute('data-range'),
    ).toBe('start');
  });
});

describe('TIME-A06-F16 keyboard', () => {
  const key = (el: HTMLElement, k: string) =>
    el.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: k,
        altKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
  it('shifts, extends, clears and stops at the bounds', async () => {
    const x = await pair({
      minTime: '08:00',
      maxTime: '12:00',
      announcements: true,
      announcementDebounce: 5,
    });
    x.range.setRange('09:00', '10:00');
    key(x.start, 'ArrowRight');
    expect(x.range.getValue()).toMatchObject({ start: '09:15', end: '10:15' });
    key(x.start, 'ArrowUp');
    expect(x.range.getValue().end).toBe('10:30');
    x.range.setRange('10:00', '12:00');
    key(x.start, 'ArrowRight');
    await wait(15);
    expect(
      x.log.find(
        (l) =>
          l.name === 'announce' && l.detail.message === 'Cannot move later',
      ),
    ).toBeDefined();
    key(x.start, 'Backspace');
    expect(x.range.getValue().start).toBeNull();
  });
  it('can be disabled or remapped', async () => {
    const off = await pair({ keyboardShortcuts: false });
    off.range.setRange('09:00', '10:00');
    key(off.start, 'ArrowRight');
    expect(off.range.getValue().start).toBe('09:00');
    const map = await pair({
      keyboardShortcuts: { 'Alt+l': 'shiftLater' },
      rangeShiftStep: 30,
    });
    map.range.setRange('09:00', '10:00');
    key(map.start, 'l');
    expect(map.range.getValue().start).toBe('09:30');
  });
});

describe('TIME-A06-F17 announcements', () => {
  it('debounces, overrides text and keeps one live region', async () => {
    const x = await pair({
      announcements: true,
      announcementDebounce: 20,
      getAnnouncementText: (k, t) =>
        (k === 'cleared' ? 'Todo borrado' : undefined) ?? t,
    });
    x.range.setRange('09:00', '10:00');
    x.range.setRange('09:00', '11:00');
    await wait(60);
    expect(x.log.filter((l) => l.name === 'announce')).toHaveLength(1);
    expect(x.log.find((l) => l.name === 'announce')!.detail.message).toContain(
      '2h',
    );
    x.range.clear();
    await wait(60);
    expect(document.querySelectorAll('[part=range-live]')).toHaveLength(1);
    expect(document.querySelector('[part=range-live]')!.textContent).toBe(
      'Todo borrado',
    );
  });
});

describe('TIME-A06-F18 validity and forms', () => {
  it('reports flags, focuses the first invalid picker and serializes', async () => {
    const x = await pair({
      required: true,
      minDuration: 60,
      startName: 'from',
      endName: 'to',
      name: 'slot',
      validate: (v) => (v.end === '23:00' ? 'No late slots' : null),
    });
    expect(x.range.validity()).toMatchObject({
      startMissing: true,
      endMissing: true,
      valid: false,
    });
    let focused = '';
    x.start.focus = () => {
      focused = 'start';
    };
    expect(x.range.reportValidity()).toBe(false);
    expect(focused).toBe('start');
    x.range.setRange('09:00', '10:00');
    expect(x.range.validity().valid).toBe(true);
    expect(x.range.serialize()).toEqual([
      ['from', '09:00'],
      ['to', '10:00'],
    ]);
    expect(x.range.serialize('interval')).toEqual([['slot', '09:00/10:00']]);
    x.range.options.validate = () => 'Always bad';
    expect(x.range.validity().custom).toBe(true);
  });
  it('adds fields to a form and restores the default on reset', async () => {
    const x = await pair({
      startName: 'from',
      endName: 'to',
      defaultValue: { start: '09:00', end: '10:00' },
    });
    const form = document.createElement('form');
    document.body.append(form);
    x.range.attachForm(form);
    x.range.setRange('13:00', '14:00');
    const data = new FormData(form);
    form.dispatchEvent(
      Object.assign(new Event('formdata'), { formData: data }),
    );
    expect(data.get('from')).toBe('13:00');
    form.dispatchEvent(new Event('reset'));
    expect(x.range.getValue()).toMatchObject({ start: '09:00', end: '10:00' });
  });
});

describe('TIME-A06-F19 blocked intervals', () => {
  it('rejects endpoints inside and optionally spans, with half-open edges', async () => {
    const x = await pair({
      blockedRanges: [{ start: '12:00', end: '13:00', label: 'Lunch' }],
      preventSpanningBlocked: true,
    });
    await x.start.updateComplete;
    expect(x.off(x.start)).toContain('12:30');
    expect(x.off(x.start)).not.toContain('13:00');
    x.range.setStart('11:00');
    await x.end.updateComplete;
    expect(x.off(x.end)).toContain('12:30');
    expect(x.off(x.end)).toContain('13:30');
    expect(x.off(x.end)).not.toContain('12:00');
    expect(x.range.setEnd('12:00').ok).toBe(true);
    const free = await pair({
      blockedRanges: [{ start: '12:00', end: '13:00' }],
    });
    free.range.setStart('11:00');
    expect(free.range.setEnd('14:00').ok).toBe(true);
  });
});

describe('TIME-A06-F20 programmatic api', () => {
  it('returns results, tags api changes, commits once and handles the wrong mode', async () => {
    const x = await pair({});
    const bad = x.range.setRange('10:00', '09:00');
    expect(bad).toMatchObject({ ok: false, error: 'endBeforeStart' });
    const ok = x.range.setRange('09:00', '10:00');
    expect(ok.ok).toBe(true);
    expect(x.log.filter((l) => l.name === 'range-commit')).toHaveLength(1);
    expect(x.log.find((l) => l.name === 'range-change')!.detail.source).toBe(
      'api',
    );
    expect(x.range.shiftRange(60).value).toMatchObject({
      start: '10:00',
      end: '11:00',
    });
    expect(x.range.getDuration()).toBe(60);
    expect(x.range.addTime('09:00')).toMatchObject({
      ok: false,
      error: 'modeMismatch',
    });
    const multi = new WarTimePickerRange(await picker(), undefined, {
      mode: 'multiple',
    });
    expect(multi.setRange('09:00', '10:00')).toMatchObject({
      ok: false,
      error: 'modeMismatch',
    });
    expect(multi.applyPreset('morning').error).toBe('modeMismatch');
  });
});
