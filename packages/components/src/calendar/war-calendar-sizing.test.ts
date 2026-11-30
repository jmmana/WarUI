import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';
import {
  toCssLength,
  WarCalendarFixedSizing,
} from './war-calendar-sizing.js';

let host: HTMLElement;
let calendar: WarCalendar | undefined;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  calendar?.unmount();
  calendar = undefined;
  host.remove();
  WarCalendarFixedSizing.development = false;
  vi.restoreAllMocks();
});

describe('CALE-A01-F04 fixed sizing', () => {
  it('treats numbers as px and accepts CSS length strings', () => {
    expect(toCssLength(600, 'width')).toBe('600px');
    expect(toCssLength('40rem', 'width')).toBe('40rem');
    expect(toCssLength(' 50% ', 'height')).toBe('50%');
    expect(() => toCssLength(-1, 'width')).toThrow(RangeError);
    expect(() => toCssLength(Number.NaN, 'width')).toThrow(RangeError);
    expect(() => toCssLength('wide', 'height')).toThrow(/height/);
  });

  it('sizes the host and makes only the body scroll', () => {
    calendar = new WarCalendar(host);
    calendar.mount();
    new WarCalendarFixedSizing(calendar, { width: 600, height: '25rem' });
    expect(host.style.inlineSize).toBe('600px');
    expect(host.style.blockSize).toBe('25rem');
    expect(host.style.overflow).toBe('hidden');
    const body = calendar.getRegionElement('body') as HTMLElement;
    expect(body.style.overflow).toBe('auto');
    expect(body.style.minBlockSize).toBe('0');
    expect(body.style.flex).toContain('1 1');
  });

  it('emits a single resize event per change and none when unchanged', () => {
    calendar = new WarCalendar(host);
    calendar.mount();
    const sizing = new WarCalendarFixedSizing(calendar, { width: 600, height: 400 });
    const events: unknown[] = [];
    sizing.on('resize', (detail) => events.push(detail));
    sizing.setSize({ width: 700, height: 500 });
    sizing.setSize({ width: 700 });
    sizing.setSize({ height: '30rem' });
    expect(events).toEqual([
      { width: '700px', height: '500px' },
      { width: '700px', height: '30rem' },
    ]);
    expect(host.style.inlineSize).toBe('700px');
  });

  it('does not remount when resized', () => {
    calendar = new WarCalendar(host);
    calendar.mount();
    const root = host.querySelector('.war-calendar');
    const sizing = new WarCalendarFixedSizing(calendar, { width: 300, height: 300 });
    sizing.setSize({ width: 400 });
    expect(host.querySelector('.war-calendar')).toBe(root);
  });

  it('warns in development mode for a percentage height without a definite parent', () => {
    WarCalendarFixedSizing.development = true;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar = new WarCalendar(host);
    calendar.mount();
    new WarCalendarFixedSizing(calendar, { width: 300, height: '50%' });
    expect(warn).toHaveBeenCalledTimes(1);

    warn.mockClear();
    host.parentElement?.style.setProperty('height', '300px');
    new WarCalendarFixedSizing(calendar, { width: 300, height: '50%' });
    expect(warn).not.toHaveBeenCalled();
    host.parentElement?.style.removeProperty('height');
  });

  it('removes inline sizing on destroy', () => {
    calendar = new WarCalendar(host);
    calendar.mount();
    const sizing = new WarCalendarFixedSizing(calendar, { width: 300, height: 300 });
    sizing.destroy();
    expect(host.style.inlineSize).toBe('');
    expect(host.style.blockSize).toBe('');
    expect((calendar.getRegionElement('body') as HTMLElement).style.overflow).toBe('');
  });
});