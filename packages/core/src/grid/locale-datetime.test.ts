import { describe, expect, it } from 'vitest';
import { formatDateTime } from './locale-datetime.js';

const date = new Date(Date.UTC(2026, 11, 9, 15, 30));

describe('locale date time', () => {
  it('formats by locale', () => {
    expect(
      formatDateTime(date, {
        locale: 'en-US',
        dateStyle: 'short',
        timeZone: 'UTC',
      }),
    ).toBe('12/9/26');
    expect(
      formatDateTime(date, {
        locale: 'de-DE',
        dateStyle: 'medium',
        timeZone: 'UTC',
      }),
    ).toBe('09.12.2026');
    expect(
      formatDateTime(date, {
        locale: 'en-US',
        timeStyle: 'short',
        timeZone: 'UTC',
        hour12: false,
      }),
    ).toBe('15:30');
  });
  it('accepts iso strings and epochs, and rejects invalid input', () => {
    expect(
      formatDateTime('2026-12-09T15:30:00Z', {
        locale: 'en-US',
        dateStyle: 'long',
        timeZone: 'UTC',
      }),
    ).toBe('December 9, 2026');
    expect(
      formatDateTime(date.getTime(), { locale: 'en-US', timeZone: 'UTC' }),
    ).toBe('Dec 9, 2026');
    expect(formatDateTime('nope')).toBe('');
    expect(formatDateTime(null)).toBe('');
  });
});
