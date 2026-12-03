import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarCountdown } from './war-countdown.js';
import {
  nextOccurrence,
  parseSpan,
  parseTarget,
  workingMs,
} from './countdown-time.js';

const T0 = Date.UTC(2026, 0, 5, 12, 0, 0); // Monday
const SEC = 1000;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

async function add(props: Record<string, unknown> = {}): Promise<WarCountdown> {
  const el = new WarCountdown();
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const value = (el: WarCountdown): string =>
  el.shadowRoot?.querySelector('[part="value"]')?.textContent ?? '';
async function advance(el: WarCountdown, ms: number): Promise<void> {
  vi.advanceTimersByTime(ms);
  await el.updateComplete;
}
function events(el: WarCountdown, name: string): CustomEvent[] {
  const list: CustomEvent[] = [];
  el.addEventListener(name, (e) => list.push(e as CustomEvent));
  return list;
}

test('COUN-A01-F01 counts down to an ISO target and raises finish at zero', async () => {
  const el = await add({ target: new Date(T0 + 3 * SEC).toISOString() });
  const finish = events(el, 'war-finish');
  expect(value(el)).toBe('00:00:03');
  expect(el.state).toBe('running');
  await advance(el, 1000);
  expect(value(el)).toBe('00:00:02');
  await advance(el, 2000);
  expect(value(el)).toBe('00:00:00');
  expect(el.state).toBe('finished');
  expect(finish).toHaveLength(1);
  await advance(el, 5000);
  expect(finish).toHaveLength(1);
});

test('COUN-A01-F01 accepts timestamps, Date objects and attributes', async () => {
  const a = await add({ target: T0 + 90 * SEC });
  expect(value(a)).toBe('00:01:30');
  const b = await add({ target: new Date(T0 + 61 * SEC) });
  expect(value(b)).toBe('00:01:01');
  const c = new WarCountdown();
  c.setAttribute('target', String(T0 + 2 * SEC));
  document.body.append(c);
  await c.updateComplete;
  expect(value(c)).toBe('00:00:02');
});

test('COUN-A01-F01 handles past, invalid and far-future targets safely', async () => {
  const past = await add({ target: T0 - 5000 });
  expect(past.state).toBe('finished');
  expect(value(past)).toBe('00:00:00');
  const bad = await add({ target: 'not a date' });
  expect(bad.state).toBe('idle');
  expect(value(bad)).toBe('00:00:00');
  expect(parseTarget('2026-02-30')).toBeUndefined();
  expect(parseTarget(new Date(NaN))).toBeUndefined();
  const far = await add({ target: T0 + 400 * 86_400_000 });
  expect(value(far)).toBe('400d 00:00:00');
  expect(far.state).toBe('running');
});

test('COUN-A01-F01 exposes the timer role with live regions off', async () => {
  const el = await add({ target: T0 + 5000, label: 'Sale ends' });
  const base = el.shadowRoot?.querySelector('[part="base"]');
  expect(base?.getAttribute('role')).toBe('timer');
  expect(base?.getAttribute('aria-live')).toBe('off');
  expect(base?.getAttribute('aria-label')).toBe('Sale ends');
  expect(el.getAttribute('data-state')).toBe('running');
});

test('COUN-A01-F02 counts down a duration after start()', async () => {
  const el = await add({ duration: '5m' });
  expect(el.state).toBe('idle');
  expect(value(el)).toBe('00:05:00');
  await advance(el, 10_000);
  expect(value(el)).toBe('00:05:00');
  el.start();
  await el.updateComplete;
  await advance(el, 30_000);
  expect(value(el)).toBe('00:04:30');
  expect(el.remaining).toBe(270_000);
});

test('COUN-A01-F02 handles zero, negative and huge durations', async () => {
  const zero = await add({ duration: 0 });
  zero.start();
  await zero.updateComplete;
  expect(zero.state).toBe('finished');
  const neg = await add({ duration: -5 });
  neg.start();
  expect(neg.state).toBe('idle');
  expect(parseSpan('999999999999d')).toBe(3.2e12);
  expect(parseSpan('90s')).toBe(90_000);
  expect(parseSpan('abc')).toBeUndefined();
  const attr = new WarCountdown();
  attr.setAttribute('duration', '2m');
  document.body.append(attr);
  await attr.updateComplete;
  expect(value(attr)).toBe('00:02:00');
});

test('COUN-A01-F02 autostart begins the duration on connect', async () => {
  const el = await add({ duration: 10_000, autostart: true });
  expect(el.state).toBe('running');
  await advance(el, 4000);
  expect(value(el)).toBe('00:00:06');
});

test('COUN-A01-F03 reads a zone-less target in the chosen time zone', () => {
  const ny = parseTarget('2026-07-01T09:00:00', 'America/New_York');
  expect(ny).toBe(Date.UTC(2026, 6, 1, 13, 0, 0));
  const tokyo = parseTarget('2026-07-01T09:00:00', 'Asia/Tokyo');
  expect(tokyo).toBe(Date.UTC(2026, 6, 1, 0, 0, 0));
  expect(parseTarget('2026-07-01T09:00:00+02:00', 'Asia/Tokyo')).toBe(
    Date.UTC(2026, 6, 1, 7, 0, 0),
  );
  expect(parseTarget('2026-07-01T09:00:00Z', 'Asia/Tokyo')).toBe(
    Date.UTC(2026, 6, 1, 9, 0, 0),
  );
  expect(parseTarget('2026-07-01T09:00:00+25:00')).toBeUndefined();
});

test('COUN-A01-F03 handles DST changes and invalid zones', async () => {
  // 2026-03-08 02:30 does not exist in New York; it moves forward to 03:30 EDT.
  expect(parseTarget('2026-03-08T02:30:00', 'America/New_York')).toBe(
    Date.UTC(2026, 2, 8, 7, 30, 0),
  );
  // Before and after the change the same wall time is 23h apart on the clock.
  const before = parseTarget(
    '2026-03-07T12:00:00',
    'America/New_York',
  ) as number;
  const after = parseTarget(
    '2026-03-08T12:00:00',
    'America/New_York',
  ) as number;
  expect(after - before).toBe(23 * 3_600_000);
  const el = await add({
    target: '2026-01-05T12:01:00',
    timeZone: 'Nowhere/Land',
  });
  expect(el.state).toBe('running');
  const zoned = await add({
    target: '2026-01-05T07:01:00',
    timeZone: 'America/New_York',
  });
  expect(value(zoned)).toBe('00:01:00');
});

test('COUN-A01-F04 applies a server time offset and keeps it live', async () => {
  const el = await add({
    target: T0 + 60 * SEC,
    serverTime: T0 + 10 * SEC, // local clock is 10 s behind the server
  });
  expect(value(el)).toBe('00:00:50');
  await advance(el, 5000);
  expect(value(el)).toBe('00:00:45');
});

test('COUN-A01-F04 supports negative offsets, invalid server time and large drift', async () => {
  const el = await add({ target: T0 + 60 * SEC, offset: -10_000 });
  expect(value(el)).toBe('00:01:10');
  el.offset = '5s';
  await el.updateComplete;
  expect(value(el)).toBe('00:00:55');
  const bad = await add({ target: T0 + 60 * SEC, serverTime: 'garbage' });
  expect(value(bad)).toBe('00:01:00');
  const drift = await add({
    target: T0 + 60 * SEC,
    serverTime: T0 - 3 * 86_400_000,
  });
  expect(value(drift)).toBe('3d 00:01:00');
  const stale = await add({ target: T0 + 60 * SEC, serverTime: T0 });
  expect(value(stale)).toBe('00:01:00');
});

test('COUN-A01-F05 finds the next daily, weekly, monthly and yearly occurrence', () => {
  const target = Date.UTC(2026, 0, 5, 9, 0, 0); // Monday 09:00 UTC
  const now = Date.UTC(2026, 0, 7, 10, 0, 0); // Wednesday
  expect(nextOccurrence(target, 'daily', now, 'UTC')).toBe(
    Date.UTC(2026, 0, 8, 9),
  );
  expect(nextOccurrence(target, 'weekly', now, 'UTC')).toBe(
    Date.UTC(2026, 0, 12, 9),
  );
  expect(nextOccurrence(target, 'monthly', now, 'UTC')).toBe(
    Date.UTC(2026, 1, 5, 9),
  );
  expect(nextOccurrence(target, 'yearly', now, 'UTC')).toBe(
    Date.UTC(2027, 0, 5, 9),
  );
  expect(nextOccurrence(target, 'daily', target - 1, 'UTC')).toBe(target);
});

test('COUN-A01-F05 clamps month ends and keeps wall time across DST', () => {
  const jan31 = Date.UTC(2026, 0, 31, 9);
  expect(nextOccurrence(jan31, 'monthly', Date.UTC(2026, 1, 1), 'UTC')).toBe(
    Date.UTC(2026, 1, 28, 9),
  );
  expect(
    nextOccurrence(jan31, 'month-end', Date.UTC(2026, 1, 28, 9), 'UTC'),
  ).toBe(Date.UTC(2026, 2, 31, 9));
  const ny = parseTarget('2026-03-07T09:00:00', 'America/New_York') as number;
  const next = nextOccurrence(ny, 'daily', ny + 1, 'America/New_York');
  expect(next).toBe(Date.UTC(2026, 2, 8, 13, 0, 0)); // 09:00 EDT, 23 h later
});

test('COUN-A01-F05 restarts toward the next occurrence', async () => {
  const el = await add({
    target: T0 + 2 * SEC,
    repeat: 'daily',
    timeZone: 'UTC',
  });
  const finish = events(el, 'war-finish');
  await advance(el, 3000);
  expect(el.state).toBe('running');
  expect(finish).toHaveLength(0);
  expect(value(el)).toBe('23:59:59');
  el.repeat = 'nonsense' as never;
  await el.updateComplete;
  expect(el.state).toBe('finished');
});

test('COUN-A01-F06 counts only working time', () => {
  const monday9 = Date.UTC(2026, 0, 5, 9);
  const nextMonday9 = Date.UTC(2026, 0, 12, 9);
  const hour = 3_600_000;
  expect(workingMs(monday9, nextMonday9, {}, 'UTC')).toBe(5 * 8 * hour);
  expect(
    workingMs(monday9, nextMonday9, { holidays: ['2026-01-06'] }, 'UTC'),
  ).toBe(4 * 8 * hour);
  expect(
    workingMs(
      monday9,
      monday9 + 24 * hour,
      { shifts: ['09:00-13:00', '14:00-18:00'] },
      'UTC',
    ),
  ).toBe(8 * hour);
  expect(
    workingMs(Date.UTC(2026, 0, 10), Date.UTC(2026, 0, 11), {}, 'UTC'),
  ).toBe(0);
  expect(workingMs(monday9, monday9, {}, 'UTC')).toBe(0);
  expect(workingMs(monday9, monday9 + hour, { shifts: ['bad'] }, 'UTC')).toBe(
    hour,
  );
});

test('COUN-A01-F06 uses the calendar zone and stays idle off hours', async () => {
  vi.setSystemTime(Date.UTC(2026, 0, 9, 18)); // Friday 18:00 UTC, after hours
  const el = await add({
    target: Date.UTC(2026, 0, 12, 10),
    timeZone: 'UTC',
    workCalendar: { days: [1, 2, 3, 4, 5], shifts: ['09:00-17:00'] },
  });
  expect(el.remaining).toBe(3_600_000);
  await advance(el, 3 * 3_600_000);
  expect(el.remaining).toBe(3_600_000);
  el.workCalendar = undefined;
  await el.updateComplete;
  expect(el.remaining).toBe(Date.UTC(2026, 0, 12, 10) - Date.now());
});

test('COUN-A01-F07 counts up from a target and from start()', async () => {
  const since = await add({ countDirection: 'up', target: T0 - 65 * SEC });
  expect(value(since)).toBe('00:01:05');
  await advance(since, 5000);
  expect(value(since)).toBe('00:01:10');
  expect(since.elapsed).toBe(70_000);
  const watch = await add({ countDirection: 'up' });
  expect(watch.state).toBe('idle');
  watch.start();
  await watch.updateComplete;
  await advance(watch, 3000);
  expect(value(watch)).toBe('00:00:03');
  watch.reset();
  await watch.updateComplete;
  expect(watch.state).toBe('idle');
  expect(value(watch)).toBe('00:00:00');
});

test('COUN-A01-F07 clamps a future start and switches direction', async () => {
  const future = await add({ countDirection: 'up', target: T0 + 10 * SEC });
  expect(value(future)).toBe('00:00:00');
  await advance(future, 12_000);
  expect(value(future)).toBe('00:00:02');
  vi.setSystemTime(T0);
  const el = await add({ target: T0 + 100 * SEC });
  expect(value(el)).toBe('00:01:40');
  el.countDirection = 'up';
  await el.updateComplete;
  expect(value(el)).toBe('00:00:00');
  const long = await add({
    countDirection: 'up',
    target: T0 - 400 * 86_400_000,
  });
  expect(value(long)).toBe('400d 00:00:00');
});

test('COUN-A01-F08 shows the next upcoming target and skips past entries', async () => {
  const el = await add({
    targets: [
      T0 + 30 * SEC,
      T0 - 10 * SEC,
      T0 + 10 * SEC,
      T0 + 10 * SEC,
      'bad',
    ],
  });
  const change = events(el, 'war-target-change');
  expect(value(el)).toBe('00:00:10');
  expect(el.activeTarget).toBe(T0 + 10 * SEC);
  await advance(el, 10_000);
  expect(value(el)).toBe('00:00:20');
  expect(el.state).toBe('running');
  expect(change).toHaveLength(1);
  expect(change[0]?.detail).toEqual({ index: 0, target: T0 + 30 * SEC });
  await advance(el, 20_000);
  expect(el.state).toBe('finished');
});

test('COUN-A01-F08 handles an empty list', async () => {
  const el = await add({ targets: [] });
  expect(el.state).toBe('idle');
  expect(el.activeTarget).toBeUndefined();
  const past = await add({ targets: [T0 - 1000, T0 - 2000] });
  expect(past.state).toBe('finished');
});

test('COUN-A01-F09 pauses, resumes and resets keeping accuracy', async () => {
  const el = await add({ target: T0 + 60 * SEC });
  const states = events(el, 'war-state-change');
  await advance(el, 10_000);
  el.pause();
  await el.updateComplete;
  expect(el.state).toBe('paused');
  expect(value(el)).toBe('00:00:50');
  await advance(el, 30_000);
  expect(value(el)).toBe('00:00:50');
  el.resume();
  await el.updateComplete;
  expect(el.state).toBe('running');
  expect(value(el)).toBe('00:00:50');
  await advance(el, 5000);
  expect(value(el)).toBe('00:00:45');
  el.reset();
  await el.updateComplete;
  expect(value(el)).toBe('00:00:15'); // target mode returns to the real deadline
  expect(states.map((e) => (e.detail as { state: string }).state)).toEqual([
    'paused',
    'running',
  ]);
});

test('COUN-A01-F09 ignores rapid, finished and before-start calls', async () => {
  const el = await add({ duration: 5000 });
  el.pause();
  el.resume();
  expect(el.state).toBe('idle');
  el.start();
  el.start();
  el.pause();
  el.pause();
  await el.updateComplete;
  expect(el.state).toBe('paused');
  el.resume();
  el.resume();
  await el.updateComplete;
  await advance(el, 5000);
  expect(el.state).toBe('finished');
  el.pause();
  expect(el.state).toBe('finished');
  el.reset();
  await el.updateComplete;
  expect(el.state).toBe('idle');
  expect(value(el)).toBe('00:00:05');
});

test('COUN-A01-F10 adds and removes time and reports it', async () => {
  const el = await add({ target: T0 + 60 * SEC });
  const added = events(el, 'war-add');
  expect(el.add(30_000)).toBe(true);
  await el.updateComplete;
  expect(value(el)).toBe('00:01:30');
  expect(added[0]?.detail).toEqual({ ms: 30_000, remaining: 90_000 });
  el.add(-60_000);
  await el.updateComplete;
  expect(value(el)).toBe('00:00:30');
  await advance(el, 10_000);
  expect(value(el)).toBe('00:00:20');
});

test('COUN-A01-F10 rejects invalid amounts, clamps at zero and can revive a finished timer', async () => {
  const el = await add({ target: T0 + 10 * SEC });
  expect(el.add(Number.NaN)).toBe(false);
  expect(el.add('5' as never)).toBe(false);
  el.add(-11_000);
  await el.updateComplete;
  expect(el.state).toBe('finished');
  expect(el.remaining).toBe(0);
  el.add(5000);
  await el.updateComplete;
  expect(el.state).toBe('running');
  expect(el.remaining).toBe(4000);
  const up = await add({ countDirection: 'up', target: T0 });
  up.add(10_000);
  await up.updateComplete;
  expect(value(up)).toBe('00:00:10');
});

test('COUN-A01-F11 recomputes from the clock after a throttled sleep', async () => {
  const el = await add({ target: T0 + 120 * SEC, interval: 1000 });
  const ticks = events(el, 'war-tick');
  vi.setSystemTime(T0 + 90 * SEC); // the tab slept: no timers fired
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: 'visible',
  });
  document.dispatchEvent(new Event('visibilitychange'));
  await el.updateComplete;
  expect(value(el)).toBe('00:00:30');
  expect((ticks.at(-1)?.detail as { remaining: number }).remaining).toBe(
    30_000,
  );
  await advance(el, 1000);
  expect(value(el)).toBe('00:00:29');
});

test('COUN-A01-F11 ticks on whole-second boundaries and honours interval', async () => {
  vi.setSystemTime(T0 + 500);
  const el = await add({ target: T0 + 5000 });
  const ticks = events(el, 'war-tick');
  await advance(el, 500);
  expect(ticks).toHaveLength(1); // first aligned tick after 500 ms
  expect(value(el)).toBe('00:00:04');
  vi.setSystemTime(T0);
  const slow = await add({ target: T0 + 100_000, interval: 5000 });
  const slowTicks = events(slow, 'war-tick');
  await advance(slow, 4999);
  expect(slowTicks).toHaveLength(0);
  await advance(slow, 1);
  expect(slowTicks).toHaveLength(1);
  const bogus = await add({ target: T0 + 100_000, interval: -3 });
  const bogusTicks = events(bogus, 'war-tick');
  await advance(bogus, 1000);
  expect(bogusTicks).toHaveLength(1);
});

test('COUN-A01-F11 stops timers when disconnected and resumes on reconnect', async () => {
  const el = await add({ target: T0 + 60 * SEC });
  expect(vi.getTimerCount()).toBe(1);
  el.remove();
  expect(vi.getTimerCount()).toBe(0);
  vi.setSystemTime(T0 + 20 * SEC);
  document.body.append(el);
  await el.updateComplete;
  expect(value(el)).toBe('00:00:40');
  expect(vi.getTimerCount()).toBe(1);
});

test('COUN-A01-F12 a manual clock drives time and ignores real time', async () => {
  let clock = T0;
  const el = await add({ target: T0 + 100 * SEC, now: clock });
  expect(value(el)).toBe('00:01:40');
  expect(vi.getTimerCount()).toBe(0);
  vi.advanceTimersByTime(60_000);
  expect(value(el)).toBe('00:01:40');
  el.now = clock += 40_000;
  await el.updateComplete;
  expect(value(el)).toBe('00:01:00');
  el.now = clock -= 20_000; // reverse time
  await el.updateComplete;
  expect(value(el)).toBe('00:01:20');
  el.now = T0 + 500 * SEC; // jump past the target
  await el.updateComplete;
  expect(el.state).toBe('finished');
});

test('COUN-A01-F12 accepts a clock function and the now attribute', async () => {
  let t = T0;
  const el = await add({ target: T0 + 10 * SEC, now: () => t });
  expect(value(el)).toBe('00:00:10');
  t += 5000;
  await advance(el, 1000);
  expect(value(el)).toBe('00:00:05');
  const attr = new WarCountdown();
  attr.setAttribute('target', String(T0 + 100_000));
  attr.setAttribute('now', String(T0 + 40_000));
  document.body.append(attr);
  await attr.updateComplete;
  expect(value(attr)).toBe('00:01:00');
  vi.setSystemTime(T0);
  const bad = await add({ target: T0 + 10 * SEC, now: Number.NaN });
  expect(value(bad)).toBe('00:00:10');
});

test('COUN-A01-F12 a paused manual clock keeps its frozen value', async () => {
  let clock = T0;
  const el = await add({ duration: 60_000, now: clock });
  el.start();
  el.now = clock += 10_000;
  await el.updateComplete;
  el.pause();
  await el.updateComplete;
  el.now = clock += 20_000;
  await el.updateComplete;
  expect(value(el)).toBe('00:00:50');
  el.resume();
  el.now = clock += 5_000;
  await el.updateComplete;
  expect(value(el)).toBe('00:00:45');
});

test('COUN-A01-F01 announces nothing by default and only configured thresholds', async () => {
  const quiet = await add({ target: T0 + 3 * SEC });
  await advance(quiet, 3000);
  const live = (el: WarCountdown): string =>
    el.shadowRoot?.querySelector('[part="announcement"]')?.textContent ?? '';
  expect(live(quiet)).toBe('');
  const el = await add({ target: T0 + 125 * SEC, announceAt: '60,0' });
  const region = el.shadowRoot?.querySelector('[part="announcement"]');
  expect(region?.getAttribute('role')).toBe('status');
  expect(region?.getAttribute('aria-live')).toBe('polite');
  await advance(el, 30_000);
  expect(live(el)).toBe('');
  await advance(el, 35_000);
  expect(live(el)).toBe('1 minute remaining');
  await advance(el, 60_000);
  expect(live(el)).toBe('Countdown finished');
});

test('COUN-A01-F11 announces the smallest crossed threshold after a sleep', async () => {
  const el = await add({ target: T0 + 120 * SEC, announceAt: '100,60,10' });
  vi.setSystemTime(T0 + 115 * SEC);
  document.dispatchEvent(new Event('visibilitychange'));
  await el.updateComplete;
  expect(
    el.shadowRoot?.querySelector('[part="announcement"]')?.textContent,
  ).toBe('10 seconds remaining');
});
