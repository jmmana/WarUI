import { describe, expect, it } from 'vitest';
import { getAutoInterval, getTimeTicks } from './parts/time-ticks.js';
import { getFirstInstant, getInstants } from './parts/time-zone.js';

const utc = (text: string) => Date.parse(`${text}Z`);
const HOUR = 3_600_000;
const calendar = { zone: 'UTC', weekStart: 1, fiscalYearStart: 1 };
const year = [utc('2024-01-01T00:00'), utc('2024-12-31T00:00')] as const;
const zone = 'Europe/Berlin';

describe('LINE-A06-F08 calendar ticks', () => {
  it('puts ticks on calendar boundaries, leap days and before 1970', () => {
    const day = (list: number[]) =>
      list.map((t) => new Date(t).toISOString().slice(0, 10));
    const months = getTimeTicks(
      utc('2024-01-15T00:00'),
      utc('2024-04-02T00:00'),
      { unit: 'month', step: 1 },
      calendar,
    );
    expect(day(months)).toEqual(['2024-02-01', '2024-03-01', '2024-04-01']);
    const leap = getTimeTicks(
      utc('2024-02-28T00:00'),
      utc('2024-03-01T00:00'),
      { unit: 'day', step: 1 },
      calendar,
    );
    expect(day(leap)).toEqual(['2024-02-28', '2024-02-29', '2024-03-01']);
    const old = getTimeTicks(
      utc('1965-06-01T00:00'),
      utc('1972-06-01T00:00'),
      { unit: 'year', step: 1 },
      calendar,
    );
    expect(day(old)[0]).toBe('1966-01-01');
    expect(old).toHaveLength(7);
  });

  it('picks the unit from the span and the room, within the limits', () => {
    expect(getAutoInterval(60_000, 10, {})).toEqual({
      unit: 'second',
      step: 10,
    });
    expect(getAutoInterval(30 * 24 * HOUR, 10, {}).unit).toBe('week');
    expect(getAutoInterval(5 * 365 * 24 * HOUR, 8, {}).unit).toBe('year');
    expect(getAutoInterval(30 * 24 * HOUR, 10, { max: 'day' })).toEqual({
      unit: 'day',
      step: 3,
    });
    expect(getAutoInterval(HOUR, 10, { min: 'hour' }).unit).toBe('hour');
    expect(getAutoInterval(HOUR, 100, { unit: 'minute' })).toEqual({
      unit: 'minute',
      step: 1,
    });
  });
});

describe('LINE-A06-F09 zone offsets', () => {
  it('aligns ticks to half and three quarter hour offsets', () => {
    const at = (zone: string, unit: 'day' | 'hour', step: number) =>
      new Date(
        getTimeTicks(
          utc('2024-06-01T00:00'),
          utc('2024-06-03T00:00'),
          { unit, step },
          { ...calendar, zone },
        )[0]!,
      ).toISOString();
    expect(at('Asia/Kolkata', 'day', 1)).toBe('2024-06-01T18:30:00.000Z');
    expect(at('Pacific/Chatham', 'hour', 6)).toBe('2024-06-01T05:15:00.000Z');
  });
});

describe('LINE-A06-F10 clock changes', () => {
  it('gives a repeated hour two instants and a skipped one none', () => {
    expect(getInstants(utc('2024-10-27T02:00'), zone)).toHaveLength(2);
    expect(getInstants(utc('2024-03-31T02:00'), zone)).toHaveLength(0);
    const day = (d: string) => getFirstInstant(utc(`${d}T00:00`), zone);
    expect((day('2024-04-01') - day('2024-03-31')) / HOUR).toBe(23);
    expect((day('2024-10-28') - day('2024-10-27')) / HOUR).toBe(25);
  });

  it('starts a day with no midnight at its first instant', () => {
    const start = getFirstInstant(utc('2024-09-08T00:00'), 'America/Santiago');
    expect(new Date(start).toISOString()).toBe('2024-09-08T04:00:00.000Z');
  });
});

describe('LINE-A06-F11 calendar steps', () => {
  it('starts weeks and fiscal quarters where asked', () => {
    const weeks = getTimeTicks(
      ...year,
      { unit: 'week', step: 1 },
      { ...calendar, weekStart: 0 },
    );
    expect(weeks.every((t) => new Date(t).getUTCDay() === 0)).toBe(true);
    const quarters = getTimeTicks(
      ...year,
      { unit: 'quarter', step: 1 },
      { ...calendar, fiscalYearStart: 2 },
    );
    expect(quarters.map((t) => new Date(t).getUTCMonth())).toEqual([
      1, 4, 7, 10,
    ]);
  });
});
