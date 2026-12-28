import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

async function make(props: Partial<WarDateTimePicker> = {}): Promise<WarDateTimePicker> {
  const el = document.createElement('war-date-time-picker') as WarDateTimePicker;
  Object.assign(el, { timeZone: 'UTC', ...props });
  document.body.append(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

const query = <T extends Element = HTMLElement>(el: WarDateTimePicker, selector: string): T[] => [
  ...el.renderRoot.querySelectorAll<T>(selector),
];
const first = <T extends Element = HTMLElement>(el: WarDateTimePicker, selector: string): T =>
  query<T>(el, selector)[0]!;

function record(el: WarDateTimePicker, name: string): unknown[] {
  const seen: unknown[] = [];
  el.addEventListener(name, (event) => void seen.push((event as CustomEvent).detail));
  return seen;
}

async function open(el: WarDateTimePicker): Promise<void> {
  el.open = true;
  await el.updateComplete;
  await el.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('DATE-A06-F08 list view', () => {
  const list: Partial<WarDateTimePicker> = {
    mode: 'time', valueType: 'plain-time', timeView: 'list', listInterval: 30, listStart: '08:00', listEnd: '18:00',
  };

  it('has one slot per interval between the two ends', async () => {
    const el = await make({ ...list, display: 'inline' });
    expect(query(el, '[data-slot]')).toHaveLength(21);
  });

  it('highlights the slot closest to the typed time', async () => {
    const el = await make(list);
    await open(el);
    const input = first<HTMLInputElement>(el, '[part=input]');
    input.value = '10:40';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(query(el, '[data-highlight]').map((slot) => slot.dataset['slot'])).toEqual(['10:30']);
  });
});

describe('DATE-A06-F15 closeOnTimeSelect', () => {
  const base: Partial<WarDateTimePicker> = { mode: 'time', valueType: 'plain-time', defaultValue: '10:00' };
  const cell = (el: WarDateTimePicker, label: string, index: number) =>
    query<HTMLButtonElement>(el, `[role=listbox][aria-label=${label}] [role=option]`)[index]!;

  it.each([
    [undefined, true],
    [true, false],
  ])('with %s the popup stays open %s after the last column', async (closeOnTimeSelect, isOpen) => {
    const el = await make({ ...base, closeOnTimeSelect });
    await open(el);
    cell(el, 'Hours', 14).click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    cell(el, 'Minutes', 30).click();
    await el.updateComplete;
    expect(el.open).toBe(isOpen);
  });

  it('closes after a slot with it', async () => {
    const el = await make({ ...base, timeView: 'list', closeOnTimeSelect: true });
    await open(el);
    first<HTMLButtonElement>(el, '[data-slot="12:00"]').click();
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(el.getTime()).toBe('12:00:00');
  });
});

describe('DATE-A06-F13 layouts', () => {
  const both: Partial<WarDateTimePicker> = { mode: 'datetime', display: 'inline', defaultValue: '2025-03-10T10:00' };
  const layout = (el: WarDateTimePicker) => first(el, '[part=panel]').dataset['layout'];

  it.each([
    ['side', 'side-by-side'],
    ['stacked', 'stacked'],
    ['tabs', 'tabs'],
  ] as const)('takes timePanelLayout %s', async (timePanelLayout, shown) => {
    expect(layout(await make({ ...both, timePanelLayout }))).toBe(shown);
  });

  it('switches to tabs under layoutBreakpoint with auto, and keeps the value', async () => {
    const el = await make({ ...both, timePanelLayout: 'auto', layoutBreakpoint: 10 });
    expect(layout(el)).toBe('side-by-side');
    el.layoutBreakpoint = 100_000;
    await el.updateComplete;
    expect(layout(el)).toBe('tabs');
    expect(JSON.stringify(el.getValue())).toContain('10:00');
  });

  it('puts the time first in the DOM with position start', async () => {
    const el = await make({ ...both, timePanelPosition: 'start' });
    expect(first(el, '.body').firstElementChild!.getAttribute('part')).toBe('time');
  });
});

describe('DATE-A06-F14 default time', () => {
  it.each([
    [true, '15:45'],
    [false, '17:00'],
  ])('with preserve %s a date change leaves %s', async (preserveTimeOnDateChange, time) => {
    const el = await make({ mode: 'datetime', display: 'inline', defaultTime: '17:00', preserveTimeOnDateChange, defaultValue: '2025-03-10T15:45' });
    el.selectDate({ year: 2025, month: 3, day: 12 });
    await el.updateComplete;
    expect(JSON.stringify(el.getValue())).toContain(time);
  });

  it('keeps the default time inside minTime when disabled values are clamped', async () => {
    const el = await make({ mode: 'datetime', display: 'inline', defaultTime: '06:00', minTime: '09:00', clampDisabled: true });
    first<HTMLButtonElement>(el, '[data-cell]:not([data-outside]):not([disabled])').click();
    await el.updateComplete;
    expect(JSON.stringify(el.getValue())).toContain('T09:00');
  });
});

describe('DATE-A06-F15 confirm mode', () => {
  const confirm: Partial<WarDateTimePicker> = { mode: 'time', valueType: 'plain-time', commitMode: 'confirm', defaultValue: '10:00' };
  const cell = (el: WarDateTimePicker, label: string, index: number) =>
    query<HTMLButtonElement>(el, `[role=listbox][aria-label=${label}] [role=option]`)[index]!;

  it('says draft-change and no value-change until OK', async () => {
    const el = await make({ ...confirm, okLabel: 'Keep', cancelLabel: 'Drop' });
    const drafts = record(el, 'war-draft-change');
    const changes = record(el, 'war-value-change');
    await open(el);
    cell(el, 'Hours', 14).click();
    await el.updateComplete;
    expect(drafts).toHaveLength(1);
    expect(changes).toHaveLength(0);
    expect(first(el, '[part=cancel]').textContent.trim()).toBe('Drop');
    expect(first(el, '[part=confirm]').textContent.trim()).toBe('Keep');
    first<HTMLButtonElement>(el, '[part=confirm]').click();
    expect(changes).toHaveLength(1);
  });

  it('drops the draft when the value changes from code', async () => {
    const el = await make(confirm);
    await open(el);
    cell(el, 'Hours', 14).click();
    el.value = '08:00';
    await el.updateComplete;
    first<HTMLButtonElement>(el, '[part=confirm]').click();
    await el.updateComplete;
    expect(el.getValue()).toBe('08:00:00.000');
  });

  it('hides the footer with showFooter false and shows it in immediate mode with true', async () => {
    const hidden = await make({ ...confirm, showFooter: false, display: 'inline' });
    expect(query(hidden, '[part=footer]')).toHaveLength(0);
    const shown = await make({ ...confirm, commitMode: 'immediate', showFooter: true, display: 'inline' });
    expect(query(shown, '[part=footer]')).toHaveLength(1);
  });
});

describe('DATE-A06-F18 value model', () => {
  it.each(['iso', 'epoch', 'plain-time', 'date'] as const)('round trips a time as %s', async (valueType) => {
    const el = await make({ mode: 'time', valueType });
    el.setTime('14:30');
    await el.updateComplete;
    const value = el.getValue();
    const copy = await make({ mode: 'time', valueType, defaultValue: value as never });
    expect(copy.getValue()).toEqual(value);
    expect(copy.getTime()).toBe('14:30:00');
  });

  it.each(['14:30', '14:30:00', '14:30:00.000'])('reads %s', async (text) => {
    const el = await make({ mode: 'time', valueType: 'plain-time', defaultValue: text });
    expect(el.getTime()).toBe('14:30:00');
  });
});

describe('DATE-A06-F23 clearable', () => {
  it('keeps the date with clearTarget timeOnly and names the button', async () => {
    const el = await make({ mode: 'datetime', clearable: true, clearTarget: 'timeOnly', defaultTime: '09:00', defaultValue: '2025-03-10T15:45' });
    const cleared = record(el, 'war-cleared');
    const button = first<HTMLButtonElement>(el, '[part=clear]');
    expect(button.getAttribute('aria-label')).toBe('Clear time');
    button.click();
    await el.updateComplete;
    expect(JSON.stringify(el.getValue())).toContain('2025-03-10T09:00');
    expect(cleared).toHaveLength(1);
  });

  it('empties the value and leaves the focus in the input', async () => {
    const el = await make({ mode: 'time', valueType: 'plain-time', clearable: true, defaultValue: '08:15' });
    const changes = record(el, 'war-value-change');
    const button = first<HTMLButtonElement>(el, '[part=clear]');
    button.focus();
    button.click();
    await el.updateComplete;
    expect(el.getValue()).toBeNull();
    expect(changes).toHaveLength(1);
    expect(el.shadowRoot!.activeElement).toBe(first(el, '[part=input]'));
    expect(query(el, '[part=clear]')).toHaveLength(0);
  });
});
