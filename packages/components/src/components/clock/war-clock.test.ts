import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import './locales/es.js';
import type { WarClock } from './war-clock.js';

async function mount(
  props: Partial<WarClock> = {},
  markup = '<war-clock></war-clock>',
) {
  document.body.innerHTML = markup;
  const element = document.body.querySelector('war-clock')!;
  Object.assign(element, props);
  await element.updateComplete;
  await element.updateComplete;
  return element;
}
const all = (element: WarClock, selector: string) => [
  ...element.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];
const text = (element: WarClock, part: string, index = 0) =>
  all(element, `[part~="${part}"]`)
    [index]?.textContent?.replace(/\s+/g, ' ')
    .trim();
const time = (element: WarClock) => element.shadowRoot!.querySelector('time')!;

/** A UTC local zone keeps differences equal on every machine. */
const UTC = { localZone: 'UTC', timeZone: 'UTC' };
const NOON = '2026-03-09T12:30:45Z';

beforeEach(() => {
  vi.useFakeTimers({
    now: Date.parse(NOON),
    toFake: ['Date', 'setTimeout', 'clearTimeout'],
  });
});
afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('lang');
  vi.useRealTimers();
});

describe('war-clock digital', () => {
  it('shows hours and minutes of the zone in a time element', async () => {
    const element = await mount({ timeZone: 'Asia/Kolkata', hourCycle: 'h23' });
    expect(text(element, 'time')).toBe('18:00');
    expect(time(element).getAttribute('datetime')).toBe(
      '2026-03-09T18:00:45+05:30',
    );
  });

  it('switches between 12 and 24 hours and shows seconds', async () => {
    const element = await mount({
      ...UTC,
      hourCycle: 'h12',
      showSeconds: true,
    });
    expect(text(element, 'time')).toBe('12:30:45 PM');
    element.hourCycle = 'h23';
    await element.updateComplete;
    expect(text(element, 'time')).toBe('12:30:45');
  });

  it('adds the date, the zone name or offset and the difference', async () => {
    const element = await mount({
      timeZone: 'Asia/Tokyo',
      localZone: 'America/Bogota',
      value: '2026-03-09T23:00:00Z',
      showDate: true,
      zoneDisplay: 'offset',
      showDifference: true,
    });
    expect(text(element, 'date')).toBe('Tue, Mar 10');
    expect(text(element, 'zone')).toBe('GMT+9');
    expect(text(element, 'difference')).toBe('tomorrow · +14 hr');
    element.zoneDisplay = 'name';
    await element.updateComplete;
    expect(text(element, 'zone')).toBe('Japan Standard Time');
  });

  it('is correct on both sides of a daylight saving change', async () => {
    vi.setSystemTime(Date.parse('2026-03-08T06:59:59Z'));
    const element = await mount({
      timeZone: 'America/New_York',
      hourCycle: 'h23',
      showSeconds: true,
    });
    expect(text(element, 'time')).toBe('01:59:59');
    await vi.advanceTimersByTimeAsync(1000);
    expect(text(element, 'time')).toBe('03:00:00');
    expect(time(element).getAttribute('datetime')).toBe(
      '2026-03-08T03:00:00-04:00',
    );
  });

  it('reads ISO text without an offset in the clock zone', async () => {
    const element = await mount({
      timeZone: 'Asia/Tokyo',
      hourCycle: 'h23',
      value: '2026-01-15T09:41:00',
    });
    expect(text(element, 'time')).toBe('09:41');
  });

  it('follows Spanish and reports an unknown zone', async () => {
    document.documentElement.lang = 'es';
    const element = await mount({ timeZone: 'Mars/Olympus' });
    expect(text(element, 'time')).toBe('Zona horaria desconocida');
    expect(time(element).hasAttribute('datetime')).toBe(false);
  });
});

describe('war-clock time source', () => {
  it('ticks each shown unit and emits war-tick', async () => {
    const element = await mount({ ...UTC, hourCycle: 'h23' });
    const ticks = vi.fn();
    element.addEventListener('war-tick', ticks);
    await vi.advanceTimersByTimeAsync(15_000);
    expect(text(element, 'time')).toBe('12:31');
    expect(ticks).toHaveBeenCalledTimes(1);
  });

  it('pauses, resumes at the current time and stops its timer', async () => {
    const element = await mount({
      ...UTC,
      hourCycle: 'h23',
      showSeconds: true,
    });
    element.paused = true;
    await element.updateComplete;
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(10_000);
    element.requestUpdate();
    await element.updateComplete;
    expect(text(element, 'time')).toBe('12:30:45');
    element.paused = false;
    await element.updateComplete;
    expect(text(element, 'time')).toBe('12:30:55');
  });

  it('redraws after a new device time, and only then', async () => {
    const element = await mount({ ...UTC, hourCycle: 'h23' });
    const render = vi.spyOn(element, 'render' as never);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(render).not.toHaveBeenCalled();
    vi.setSystemTime(Date.parse('2026-03-09T18:05:00Z'));
    window.dispatchEvent(new Event('focus'));
    await element.updateComplete;
    expect(text(element, 'time')).toBe('18:05');
    expect(render).toHaveBeenCalledTimes(1);
  });

  it('adds the server offset and never ticks on a fixed value', async () => {
    const element = await mount({
      ...UTC,
      hourCycle: 'h23',
      clockOffset: 3_600_000,
    });
    expect(text(element, 'time')).toBe('13:30');
    expect(element.getTime().toISOString()).toBe('2026-03-09T13:30:45.000Z');
    element.value = 0;
    await element.updateComplete;
    expect(text(element, 'time')).toBe('00:00');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('stops the shared timer when the last clock leaves', async () => {
    document.body.innerHTML =
      '<war-clock></war-clock><war-clock show-seconds></war-clock>';
    await vi.waitFor(() => expect(vi.getTimerCount()).toBe(1));
    document.body.innerHTML = '';
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('war-clock board, face and accessibility', () => {
  it('lays out one clock per zone with city, difference and day or night', async () => {
    const element = await mount(
      {},
      '<war-clock zones="Asia/Tokyo, America/New_York" local-zone="UTC" show-day-night></war-clock>',
    );
    expect(all(element, '[role="listitem"]')).toHaveLength(2);
    expect(text(element, 'label', 1)).toBe('New York');
    expect(text(element, 'difference', 0)).toBe('today · +9 hr');
    expect(all(element, '[part="clock"]').map((c) => c.dataset.period)).toEqual(
      ['night', 'day'],
    );
    expect(
      all(element, '[part="day-night"]')[0]!.getAttribute('aria-label'),
    ).toBe('Night');
  });

  it('takes captions from objects or JSON', async () => {
    const element = await mount(
      {},
      `<war-clock zones='[{"timeZone":"Europe/Madrid","label":"Head office"}]'></war-clock>`,
    );
    expect(text(element, 'label')).toBe('Head office');
  });

  it('names the group and announces nothing by itself', async () => {
    const element = await mount({ timeZone: 'America/Sao_Paulo' });
    const group = all(element, '[part="clock"]')[0]!;
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Time in Sao Paulo');
    expect(all(element, '[aria-live], [role="timer"]')).toHaveLength(0);
  });

  it('draws an analog face with hands and keeps the time as text', async () => {
    const element = await mount({
      ...UTC,
      face: 'analog',
      numerals: 'roman',
      ticks: 'hours',
    });
    await vi.waitFor(() =>
      expect(all(element, 'svg [part="dial"]')).toHaveLength(1),
    );
    expect(all(element, '[part="numeral"]')[0]!.textContent).toBe('XII');
    expect(all(element, '[part="tick"]')).toHaveLength(12);
    expect(
      all(element, '[part~="hour-hand"]')[0]!.getAttribute('transform'),
    ).toBe('rotate(15 50 50)');
    expect(all(element, '[part~="second-hand"]')).toHaveLength(0);
    expect(time(element).className).toBe('visually-hidden');
    element.showSeconds = true;
    element.secondHand = 'smooth';
    await element.updateComplete;
    const sweep = element.shadowRoot!.querySelector<SVGElement>('.smooth')!;
    expect(sweep.style.animationDelay).toMatch(/^-45\.\d{3}s$/);
    element.paused = true;
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('.smooth')).toBeNull();
  });
});
