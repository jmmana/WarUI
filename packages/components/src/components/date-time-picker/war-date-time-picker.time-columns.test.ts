import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { handleEarlyColumnKey } from './date-time-picker-time-entry.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

async function make(props: Partial<WarDateTimePicker> = {}): Promise<WarDateTimePicker> {
  const el = document.createElement('war-date-time-picker') as WarDateTimePicker;
  Object.assign(el, { mode: 'time', valueType: 'plain-time', showSeconds: false, ...props });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const query = <T extends Element = HTMLElement>(el: WarDateTimePicker, selector: string): T[] => [
  ...el.renderRoot.querySelectorAll<T>(selector),
];
const input = (el: WarDateTimePicker): HTMLInputElement => query<HTMLInputElement>(el, '[part=input]')[0]!;
const column = (el: WarDateTimePicker, label: string): HTMLButtonElement[] =>
  query<HTMLButtonElement>(el, `[role=listbox][aria-label=${label}] [role=option]`);

async function open(el: WarDateTimePicker): Promise<void> {
  el.open = true;
  await el.updateComplete;
}

function press(target: Element, key: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDateTimePicker time columns', () => {
  it('is a combobox and reports hours and minutes with value-change', async () => {
    const seen = vi.fn();
    const el = await make();
    el.addEventListener('war-value-change', (event) => void seen((event as CustomEvent).detail));
    expect(input(el).getAttribute('role')).toBe('combobox');
    expect(input(el).getAttribute('aria-expanded')).toBe('false');
    await open(el);
    expect(el.renderRoot.querySelector(`#${input(el).getAttribute('aria-controls')}`)).not.toBeNull();
    column(el, 'Hours')[14]!.click();
    await el.updateComplete;
    column(el, 'Minutes')[30]!.click();
    await el.updateComplete;
    expect(input(el).value).toBe('14:30');
    expect(seen).toHaveBeenLastCalledWith(expect.objectContaining({ hours: 14, minutes: 30 }));
  });

  it('opens a readonly picker only when asked, and picks change nothing', async () => {
    const el = await make({ readonly: true, value: '09:00' });
    el.show();
    expect(el.open).toBe(false);
    el.openWhenReadonly = true;
    el.show();
    await el.updateComplete;
    expect(el.open).toBe(true);
    column(el, 'Hours')[14]!.click();
    await el.updateComplete;
    expect(input(el).value).toBe('09:00');
  });

  it('follows the locale when hourCycle is auto', async () => {
    const american = await make({ hourCycle: 'auto', locale: 'en-US', value: '14:30' });
    await open(american);
    expect(column(american, 'Hours')).toHaveLength(12);
    const british = await make({ hourCycle: 'auto', locale: 'en-GB', value: '14:30' });
    await open(british);
    expect(column(british, 'Hours')).toHaveLength(24);
  });

  it('keeps hidden seconds and warns about milliseconds without seconds', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await make({ defaultValue: '10:15:42' });
    await open(el);
    column(el, 'Hours')[11]!.click();
    await el.updateComplete;
    expect(el.getValue()).toBe('11:15:42.000');
    await make({ showMilliseconds: true });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('needs seconds'));
  });

  it('warns about a step that does not divide 60', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await make({ minuteStep: 7 });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('does not divide 60'));
  });

  it('rounds typed text up past midnight and flags it', async () => {
    const seen = vi.fn();
    const el = await make({ minuteStep: 15, precision: 'minute', snapTypedToStep: 'nearest', stepRounding: 'ceil', defaultValue: '10:00' });
    el.addEventListener('war-value-change', (event) => void seen((event as CustomEvent).detail));
    input(el).value = '23:59';
    input(el).dispatchEvent(new Event('input', { bubbles: true }));
    press(input(el), 'Enter');
    await el.updateComplete;
    expect(el.getValue()).toBe('00:00:00.000');
    expect(seen).toHaveBeenLastCalledWith(expect.objectContaining({ stepOverflow: true }));
  });

  it('says why Now is disabled', async () => {
    const el = await make({ showNowButton: true, now: () => Date.UTC(2025, 0, 1, 3), maxTime: '00:01', minTime: '00:00' });
    await open(el);
    const button = query<HTMLButtonElement>(el, '[part=now-button]')[0]!;
    expect(button.disabled).toBe(true);
    expect(button.title).toBe('The current time is not available');
    el.uiLocale = 'es';
    await el.updateComplete;
    expect(button.title).toBe('La hora actual no está disponible');
  });

  it('has one tab stop per column, and typed digits choose', async () => {
    const el = await make({ defaultValue: '10:00' });
    await open(el);
    await vi.waitFor(async () => {
      await el.updateComplete;
      expect(column(el, 'Minutes').filter((cell) => cell.tabIndex === 0)).toHaveLength(1);
    });
    const minutes = column(el, 'Minutes');
    press(minutes[0]!, '4');
    press(minutes[4]!, '5');
    await el.updateComplete;
    expect(el.getValue()).toBe('10:45:00.000');
  });

  it('keeps one tab stop when a click follows the arrows', async () => {
    const el = await make({ defaultValue: '10:10' });
    await open(el);
    const minutes = () => column(el, 'Minutes');
    minutes()[10]!.focus();
    press(minutes()[10]!, 'ArrowDown');
    press(minutes()[11]!, 'ArrowDown');
    minutes()[11]!.click();
    await el.updateComplete;
    expect(minutes().flatMap((cell, index) => (cell.tabIndex === 0 ? [index] : []))).toEqual([11]);
  });

  it('keeps the hidden seconds and drops the hidden milliseconds on a pick, as before', async () => {
    const el = await make({ defaultValue: '10:00:42.500', precision: 'millisecond' });
    await open(el);
    column(el, 'Minutes')[15]!.click();
    await el.updateComplete;
    expect(el.getValue()).toBe('10:15:42.000');
  });

  it('drops the seconds at minute precision', async () => {
    const el = await make({ defaultValue: '10:00:42', precision: 'minute' });
    await open(el);
    column(el, 'Minutes')[15]!.click();
    await el.updateComplete;
    expect(el.getValue()).toBe('10:15:00.000');
  });

  it('replays an early column key only while a column has the focus', async () => {
    const el = await make({ defaultValue: '10:10' });
    await open(el);
    const early = (target: Element): void => {
      const event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
      Object.defineProperty(event, 'composedPath', { value: () => [target] });
      handleEarlyColumnKey(el as unknown as DateTimePickerHost, event);
    };
    const cell = column(el, 'Minutes')[10]!;
    cell.focus();
    early(cell);
    await vi.waitFor(() => expect(el.shadowRoot!.activeElement).toBe(column(el, 'Minutes')[11]));
    cell.focus();
    early(cell);
    input(el).focus();
    await new Promise((done) => setTimeout(done, 50));
    expect(el.shadowRoot!.activeElement).toBe(input(el));
  });
});
