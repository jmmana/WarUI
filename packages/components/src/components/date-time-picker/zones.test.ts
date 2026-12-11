import { describe, expect, test } from 'vitest';
import {
  announceAdjustment,
  changeDisplayZone,
  checkInstant,
  createRuleProvider,
  createZoneClock,
  createZoneLog,
  dayLengthHours,
  daySlots,
  expressInstant,
  formatOffset,
  hydrationZone,
  offsetLabel,
  overlapChoices,
  parseZonedValue,
  providerOffset,
  resolveWall,
  resolveZoneId,
  roundTrip,
  searchZones,
  splitZoneSuffix,
  stepInstant,
  toFloating,
  toZoned,
  wallStatus,
  zoneOptions,
} from './zones.js';

const NY = 'America/New_York';
const spring = Date.UTC(2024, 2, 10, 2, 30); // wall 02:30 does not exist in New York
const fall = Date.UTC(2024, 10, 3, 1, 30); // wall 01:30 happens twice

describe('zone ids', () => {
  test('aliases, unknown ids and fallbacks', () => {
    expect(resolveZoneId('Asia/Calcutta')).toMatchObject({
      zone: 'Asia/Kolkata',
      aliased: true,
    });
    expect(resolveZoneId('Europe/Berlinn')).toMatchObject({
      zone: 'UTC',
      fallbackUsed: true,
    });
    expect(resolveZoneId('Nope/Zone', 'previous', NY).zone).toBe(NY);
    expect(resolveZoneId('local').valid).toBe(true);
  });
  test('offset labels', () => {
    const t = Date.UTC(2025, 2, 10, 14);
    expect(offsetLabel(t, 'Asia/Kolkata')).toBe('UTC+5:30');
    expect(offsetLabel(t, NY, 'iso')).toBe('-04:00');
    expect(formatOffset(-570, 'gmt')).toBe('GMT-09:30');
    expect(offsetLabel(t, 'Australia/Lord_Howe', 'iso')).toBe('+11:00');
  });
  test('historical offsets with seconds are rounded or shown', () => {
    expect(formatOffset(60.5, 'iso', 'round')).toBe('+01:01');
    expect(formatOffset(60.5, 'iso', 'truncate')).toBe('+01:00');
    expect(formatOffset(61.5, 'iso', 'seconds')).toBe('+01:01:30');
  });
});
describe('value modes', () => {
  const t = Date.UTC(2025, 6, 1, 8, 0);
  test('utc, offset, zoned and floating', () => {
    expect(
      expressInstant(t, { mode: 'utc', displayZone: 'Europe/Berlin' }),
    ).toBe('2025-07-01T08:00:00Z');
    expect(
      expressInstant(t, {
        mode: 'offset',
        valueZone: 'Europe/London',
        displayZone: 'Asia/Tokyo',
      }),
    ).toBe('2025-07-01T09:00:00+01:00');
    expect(
      expressInstant(t, {
        mode: 'offset',
        preservedOffset: -300,
        displayZone: 'UTC',
      }),
    ).toBe('2025-07-01T03:00:00-05:00');
    expect(
      expressInstant(t, { mode: 'zoned', valueZone: 'Europe/Paris' }),
    ).toBe('2025-07-01T10:00:00+02:00[Europe/Paris]');
    expect(
      expressInstant(t, { mode: 'floating', displayZone: 'Europe/Berlin' }),
    ).toBe('2025-07-01T10:00:00');
  });
  test('parsing with offsets, zones and conflicts', () => {
    expect(parseZonedValue('2025-07-01T10:00:00+02:00')?.instant).toBe(t);
    expect(parseZonedValue('2025-07-01T10:00[Europe/Paris]')?.instant).toBe(t);
    expect(parseZonedValue('2025-07-01T10:00')?.instant).toBeNull();
    expect(parseZonedValue('nope')).toBeUndefined();
    const conflict = '2025-07-01T10:00:00+05:00[Europe/Paris]';
    expect(parseZonedValue(conflict)?.conflict).toBe(true);
    expect(
      parseZonedValue(conflict, { offsetConflictPolicy: 'zone' })?.instant,
    ).toBe(t);
    expect(
      parseZonedValue(conflict, { offsetConflictPolicy: 'reject' })?.instant,
    ).toBeNull();
  });
});

describe('daylight saving', () => {
  test('gap and overlap detection', () => {
    expect(wallStatus(spring, NY)).toBe('gap');
    expect(wallStatus(fall, NY)).toBe('overlap');
    expect(wallStatus(Date.UTC(2024, 5, 1, 12), NY)).toBe('valid');
    expect(overlapChoices(fall, NY)).toHaveLength(2);
  });
  test('gap policies', () => {
    expect(resolveWall(spring, NY, { gap: 'forward' }).wall).toBe(
      Date.UTC(2024, 2, 10, 3, 30),
    );
    expect(resolveWall(spring, NY, { gap: 'backward' }).wall).toBe(
      Date.UTC(2024, 2, 10, 1, 30),
    );
    expect(resolveWall(spring, NY, { gap: 'reject' })).toMatchObject({
      instant: null,
      action: 'rejected',
    });
  });
  test('overlap policies', () => {
    const [a, b] = overlapChoices(fall, NY)!;
    expect(resolveWall(fall, NY, { overlap: 'earlier' }).instant).toBe(a);
    expect(resolveWall(fall, NY, { overlap: 'later' }).instant).toBe(b);
    expect(b - a).toBe(3_600_000);
    expect(resolveWall(fall, NY, { overlap: 'reject' }).instant).toBeNull();
  });
  test('23 and 25 hour days', () => {
    expect(dayLengthHours(spring, NY)).toBe(23);
    expect(dayLengthHours(fall, NY)).toBe(25);
    expect(dayLengthHours(Date.UTC(2024, 5, 1), NY)).toBe(24);
    expect(daySlots(spring, NY, 60)).toHaveLength(23);
    expect(daySlots(fall, NY, 60)).toHaveLength(25);
    expect(daySlots(fall, NY, 60, { showDuplicates: false })).toHaveLength(24);
    const gaps = daySlots(spring, NY, 60, { showGaps: true });
    expect(gaps.filter((s) => s.status === 'gap').map((s) => s.label)).toEqual([
      '02:00',
    ]);
    expect(
      daySlots(fall, NY, 60).filter((s) => s.status === 'overlap-second'),
    ).toHaveLength(1);
  });
  test('elapsed versus wall arithmetic', () => {
    const before = resolveWall(Date.UTC(2024, 10, 3, 0, 30), NY).instant!;
    const elapsed = stepInstant(before, 120, NY, 'elapsed');
    const wall = stepInstant(before, 120, NY, 'wall');
    expect(elapsed - before).toBe(7_200_000);
    expect(wall - before).toBe(10_800_000);
  });
});

describe('conversions and constraints', () => {
  test('floating to zoned and back', () => {
    const z = toZoned('2024-03-10T02:30', NY, { gap: 'forward' })!;
    expect(z.value).toBe('2024-03-10T03:30:00-04:00[America/New_York]');
    expect(z.resolved.status).toBe('gap');
    expect(toFloating('2024-03-10T03:30:00-04:00', NY)).toBe(
      '2024-03-10T03:30:00',
    );
    expect(toZoned('x', NY)).toBeUndefined();
  });
  test('zone change policies', () => {
    const t = Date.UTC(2025, 2, 10, 14);
    expect(
      changeDisplayZone(t, NY, 'Europe/Berlin', 'keep-instant').instant,
    ).toBe(t);
    const kept = changeDisplayZone(
      t,
      'UTC',
      'Europe/Berlin',
      'keep-wall',
    ).instant!;
    expect(kept).toBe(t - 3_600_000);
  });
  test('round trip keeps the inbound string', () => {
    const inbound = '2025-07-01T10:00:00+02:00';
    const t = Date.UTC(2025, 6, 1, 8);
    expect(roundTrip(inbound, t, () => 'x')).toBe(inbound);
    expect(roundTrip(inbound, t + 1000, () => 'x')).toBe('x');
    expect(roundTrip(undefined, null, () => 'x')).toBeNull();
  });
  test('bounds compare instants across zones', () => {
    const t = Date.UTC(2025, 0, 1, 12);
    expect(checkInstant(t, { min: '2025-01-01T08:00:00-05:00' })).toBe(
      'before-min',
    );
    expect(checkInstant(t, { min: '2025-01-01T07:00:00-05:00' })).toBe('ok');
    expect(
      checkInstant(t, {
        max: '2025-01-01T12:00',
        constraintTimeZone: 'Asia/Tokyo',
      }),
    ).toBe('after-max');
    expect(
      checkInstant(t, { disabledRanges: [{ start: t - 1000, end: t + 1000 }] }),
    ).toBe('disabled');
  });
});

describe('typed input, lists, provider, log', () => {
  test('suffix splitting', () => {
    expect(splitZoneSuffix('2025-01-01 10:00 +05:30')).toMatchObject({
      text: '2025-01-01 10:00',
      offset: 330,
    });
    expect(splitZoneSuffix('2025-01-01 10:00 EST').offset).toBe(-300);
    expect(splitZoneSuffix('2025-01-01 10:00 Europe/Paris').zone).toBe(
      'Europe/Paris',
    );
    expect(splitZoneSuffix('2025-01-01 10:00 ABC').offset).toBeNull();
    expect(splitZoneSuffix('10:00 ABC', { ABC: 90 }).offset).toBe(90);
  });
  test('options, grouping and search', () => {
    const at = Date.UTC(2025, 0, 1);
    const list = zoneOptions(['Asia/Kolkata', 'Europe/Berlin', NY], at, {
      groupBy: 'region',
    });
    expect(list.map((o) => o.group)).toEqual(['Asia', 'Europe', 'America']);
    expect(searchZones(list, 'new york').map((o) => o.id)).toEqual([NY]);
    expect(searchZones(list, '+5:30').map((o) => o.id)).toEqual([
      'Asia/Kolkata',
    ]);
    expect(
      zoneOptions(['UTC'], at, { labelFormatter: (id, o) => `${id}!${o}` })[0]
        ?.label,
    ).toBe('UTC!UTC+0');
  });
  test('provider, clock and hydration', () => {
    const provider = createRuleProvider({ 'Mars/Base': () => 90 });
    expect(providerOffset(0, 'Mars/Base', provider)).toBe(90);
    const errors: unknown[] = [];
    expect(providerOffset(0, 'Nope', provider, (e) => errors.push(e))).toBe(0);
    expect(errors).toHaveLength(1);
    const clock = createZoneClock({ now: 5, runtimeTimeZone: 'UTC' });
    expect(clock.now()).toBe(5);
    expect(hydrationZone('UTC', NY, 'client')).toBe(NY);
    expect(hydrationZone('UTC', NY)).toBe('UTC');
  });
  test('event log and announcements', () => {
    const log = createZoneLog(2, () => 1);
    log.push('dstResolved', { a: 1 });
    log.push('valueCoerced', {});
    log.push('invalidChange', {});
    expect(log.entries.map((e) => e.type)).toEqual([
      'valueCoerced',
      'invalidChange',
    ]);
    log.clear();
    expect(log.entries).toHaveLength(0);
    const v = { time: '03:30', requested: '02:30', zone: NY };
    expect(announceAdjustment('gapForward', v)).toContain('03:30');
    expect(announceAdjustment('gapForward', v, { verbosity: 'terse' })).toBe(
      'Moved to 03:30',
    );
    expect(
      announceAdjustment('rejected', v, {
        messages: { rejected: 'Nein {requested}' },
      }),
    ).toBe('Nein 02:30');
  });
});

import {
  deterministicRender,
  getRangeLength,
  isDaySkipped,
  startOfDay,
} from './zones.js';

describe('start of day, DST ranges and deterministic render', () => {
  const wall = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d);
  test('a skipped day has no start instant', () => {
    expect(isDaySkipped(wall(2011, 12, 30), 'Pacific/Apia')).toBe(true);
    expect(isDaySkipped(wall(2011, 12, 29), 'Pacific/Apia')).toBe(false);
    expect(startOfDay(wall(2011, 12, 30), 'Pacific/Apia').instant).toBeNull();
  });
  test('midnight inside a DST gap starts the day at 01:00', () => {
    const s = startOfDay(wall(2024, 9, 8), 'America/Santiago');
    expect(s.midnightShifted).toBe(true);
    expect(s.wall).toBe(Date.UTC(2024, 8, 8, 1));
    expect(startOfDay(wall(2024, 3, 15), 'UTC').midnightShifted).toBe(false);
  });
  test('range across DST counts days and reports elapsed hours', () => {
    const r = getRangeLength(
      wall(2025, 3, 8),
      wall(2025, 3, 10),
      'America/New_York',
    );
    expect(r).toEqual({ days: 2, hours: 47 });
    expect(
      getRangeLength(wall(2025, 11, 1), wall(2025, 11, 3), 'America/New_York')
        .hours,
    ).toBe(49);
  });
  test('rendering depends only on instant, zone and locale', () => {
    const t = Date.UTC(2024, 2, 15, 23, 30);
    const a = deterministicRender(t, 'Pacific/Auckland', 'en-US');
    expect(a).toContain('March 16, 2024');
    expect(deterministicRender(t, 'Pacific/Auckland', 'en-US')).toBe(a);
    expect(deterministicRender(t, 'UTC', 'en-US')).toContain('March 15, 2024');
  });
});
