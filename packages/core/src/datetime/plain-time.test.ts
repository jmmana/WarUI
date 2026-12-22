import { describe, expect, it } from 'vitest';
import {
  formatIsoTime,
  isTimeInRange,
  localeHourCycle,
  parseIsoTime,
  parseTypedTime,
  timeSlots,
  toIsoTime,
} from './plain-time.js';

const read = (text: string, locale = 'en-US'): string => {
  const seconds = parseTypedTime(text, locale);
  return seconds === undefined ? '' : toIsoTime(seconds);
};

describe('plain times', () => {
  it('reads forgiving formats', () => {
    for (const text of ['9', '09', '900', '0900', '9:00', '9.00', '9h', '9 am', '9a'])
      expect(read(text), text).toBe('09:00');
    expect(read('930')).toBe('09:30');
    expect(read('21h30', 'es-CO')).toBe('21:30');
    expect(read('9:30 p. m.', 'es-CO')).toBe('21:30');
    expect(read('12 am')).toBe('00:00');
    expect(read('12pm')).toBe('12:00');
    expect(parseTypedTime('10:20:30', 'en-US')).toBe(37230);
  });

  it('refuses what is not one time', () => {
    for (const text of ['', 'noon-ish', '25:00', '9:75', '13 pm', '1:2:3:4', '1234567'])
      expect(read(text), text).toBe('');
  });

  it('follows the clock of the locale', () => {
    expect(localeHourCycle('en-US')).toBe('h12');
    expect(localeHourCycle('es-ES')).toBe('h23');
    expect(formatIsoTime('21:30', { locale: 'en-US' })).toMatch(/09:30\sPM/);
    expect(formatIsoTime('21:30', { locale: 'en-US', hourCycle: 'h23' })).toBe('21:30');
  });

  it('keeps ISO text, limits and steps', () => {
    expect(parseIsoTime('24:00')).toBeUndefined();
    expect(toIsoTime(-60)).toBe('23:59');
    expect(timeSlots(3600, 8 * 3600, 10 * 3600).map((s) => toIsoTime(s))).toEqual(['08:00', '09:00', '10:00']);
    expect(isTimeInRange(0, 22 * 3600, 2 * 3600)).toBe(true);
    expect(isTimeInRange(12 * 3600, 22 * 3600, 2 * 3600)).toBe(false);
  });
});
