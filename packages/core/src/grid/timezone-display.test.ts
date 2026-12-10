import { describe, expect, it } from 'vitest';
import {
  formatInZone,
  isValidTimeZone,
  toStorageValue,
  zoneOffsetMinutes,
} from './timezone-display.js';

describe('timezone display', () => {
  const instant = new Date('2026-12-09T15:30:00Z');
  it('shows the same instant in different zones', () => {
    expect(formatInZone(instant, 'UTC')).toBe('2026-12-09 15:30 UTC+00:00');
    expect(formatInZone(instant, 'America/Bogota')).toBe(
      '2026-12-09 10:30 UTC-05:00',
    );
    expect(formatInZone(instant, 'Asia/Kolkata')).toBe(
      '2026-12-09 21:00 UTC+05:30',
    );
  });
  it('follows daylight saving time', () => {
    expect(
      zoneOffsetMinutes(new Date('2026-07-01T12:00:00Z'), 'Europe/Madrid'),
    ).toBe(120);
    expect(
      zoneOffsetMinutes(new Date('2026-12-01T12:00:00Z'), 'Europe/Madrid'),
    ).toBe(60);
  });
  it('stores UTC and validates zones', () => {
    expect(toStorageValue(1796830200000)).toBe('2026-12-09T15:30:00.000Z');
    expect(() => toStorageValue('x')).toThrow(RangeError);
    expect(isValidTimeZone('Mars/Base')).toBe(false);
    expect(() => formatInZone(instant, 'Mars/Base')).toThrow(RangeError);
  });
});
