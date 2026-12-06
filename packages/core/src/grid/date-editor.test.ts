import { describe, expect, it } from 'vitest';
import { createDateEditor } from './date-editor.js';

const uk = { locale: 'en-GB', format: 'dd/MM/yyyy' } as const;

describe('date editor parsing', () => {
  it('parses typed text with the locale format', () => {
    const r = createDateEditor(uk).parse('15/03/2025');
    expect(r).toEqual({ ok: true, value: '2025-03-15', iso: '2025-03-15' });
  });
  it('uses the locale default pattern', () => {
    const r = createDateEditor({ locale: 'en-GB' }).parse('15/03/2025');
    expect(r.ok && r.iso).toBe('2025-03-15');
    const us = createDateEditor({ locale: 'en-US' }).parse('3/15/2025');
    expect(us.ok && us.iso).toBe('2025-03-15');
  });
  it('expands two-digit years and can reject them', () => {
    const e = createDateEditor(uk);
    expect(e.parse('15/03/25')).toMatchObject({ iso: '2025-03-15' });
    expect(e.parse('15/03/70')).toMatchObject({ iso: '1970-03-15' });
    const strict = createDateEditor({
      ...uk,
      twoDigitYear: { strategy: 'reject' },
    });
    expect(strict.parse('15/03/25')).toMatchObject({
      ok: false,
      code: 'invalid',
    });
  });
  it('rejects February 29 in a non-leap year', () => {
    const e = createDateEditor(uk);
    expect(e.parse('29/02/2025')).toMatchObject({
      ok: false,
      code: 'impossible',
    });
    expect(e.parse('29/02/2024')).toMatchObject({
      ok: true,
      iso: '2024-02-29',
    });
  });
  it('handles empty input', () => {
    expect(createDateEditor(uk).parse('  ')).toMatchObject({
      ok: false,
      code: 'empty',
    });
    expect(createDateEditor({ ...uk, allowNull: true }).parse('')).toEqual({
      ok: true,
      value: null,
      iso: null,
    });
  });
  it('rejects garbage', () => {
    expect(createDateEditor(uk).parse('hello')).toMatchObject({
      code: 'invalid',
    });
  });
});

describe('date editor limits', () => {
  const e = createDateEditor({
    ...uk,
    min: '2025-03-10',
    max: new Date(2025, 2, 20),
    disabledDates: (iso) => iso === '2025-03-12',
  });
  it('refuses dates outside min and max', () => {
    expect(e.parse('09/03/2025')).toMatchObject({ ok: false, code: 'min' });
    expect(e.parse('21/03/2025')).toMatchObject({ ok: false, code: 'max' });
    expect(e.parse('10/03/2025')).toMatchObject({ ok: true });
    expect(e.parse('20/03/2025')).toMatchObject({ ok: true });
  });
  it('refuses disabled dates', () => {
    expect(e.parse('12/03/2025')).toMatchObject({
      ok: false,
      code: 'disabled',
    });
  });
  it('validates configuration', () => {
    expect(() =>
      createDateEditor({ min: '2025-02-01', max: '2025-01-01' }),
    ).toThrow();
    expect(() => createDateEditor({ min: 'nope' })).toThrow();
    expect(() => createDateEditor({ firstDayOfWeek: 9 })).toThrow();
    expect(() => createDateEditor({ format: 'dd/MM' })).toThrow();
  });
});

describe('date storage', () => {
  it('stores a Date at local midnight without shifting the day', () => {
    const r = createDateEditor({ ...uk, valueType: 'date' }).parse(
      '15/03/2025',
    );
    expect(r.ok).toBe(true);
    const d = (r as { value: Date }).value;
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2025, 2, 15]);
    expect(d.getHours()).toBe(0);
  });
  it('round trips stored values and formats them', () => {
    const e = createDateEditor({ ...uk, valueType: 'date' });
    const d = e.toStored('2025-03-30') as Date;
    expect(e.fromStored(d)).toBe('2025-03-30');
    expect(e.formatDate('2025-03-30')).toBe('30/03/2025');
    expect(e.fromStored('2025-02-30')).toBeUndefined();
    expect(e.formatDate(null)).toBe('');
  });
});

describe('calendar', () => {
  const e = createDateEditor({
    ...uk,
    firstDayOfWeek: 1,
    min: '2025-03-05',
    now: () => new Date(2025, 2, 15),
  });
  it('moves focus with arrows, pages, home and end', () => {
    expect(e.moveFocus('2025-03-15', 'ArrowRight')).toBe('2025-03-16');
    expect(e.moveFocus('2025-03-15', 'ArrowLeft')).toBe('2025-03-14');
    expect(e.moveFocus('2025-03-15', 'ArrowDown')).toBe('2025-03-22');
    expect(e.moveFocus('2025-03-15', 'ArrowUp')).toBe('2025-03-08');
    expect(e.moveFocus('2025-03-31', 'PageDown')).toBe('2025-04-30');
    expect(e.moveFocus('2025-03-15', 'PageUp')).toBe('2025-02-15');
    expect(e.moveFocus('2025-03-15', 'PageDown', true)).toBe('2026-03-15');
    expect(e.moveFocus('2025-03-15', 'Home')).toBe('2025-03-10');
    expect(e.moveFocus('2025-03-15', 'End')).toBe('2025-03-16');
    expect(e.moveFocus('2025-03-15', 'a')).toBeUndefined();
  });
  it('builds six weeks with disabled, today and selected days', () => {
    const month = e.getMonth(2025, 3, '2025-03-20');
    expect(month.weeks).toHaveLength(6);
    expect(month.weeks.every((w) => w.length === 7)).toBe(true);
    const days = month.weeks.flat();
    expect(days.find((d) => d.iso === '2025-03-04')?.disabled).toBe(true);
    expect(days.find((d) => d.iso === '2025-03-15')?.today).toBe(true);
    expect(days.find((d) => d.iso === '2025-03-20')?.selected).toBe(true);
    expect(month.weeks[0]?.[0]?.iso).toBe('2025-02-24');
  });
  it('exposes aria attributes', () => {
    const a = e.getDayAria('2025-03-15', '2025-03-15');
    expect(a['aria-current']).toBe('date');
    expect(a['aria-selected']).toBe('true');
    expect(a['aria-label']).toContain('2025');
    expect(e.getDayAria('2025-03-01')['aria-disabled']).toBe('true');
  });
  it('opens with Alt+ArrowDown', () => {
    expect(e.isOpenKey({ key: 'ArrowDown', altKey: true })).toBe(true);
    expect(e.isOpenKey({ key: 'ArrowDown' })).toBe(false);
  });
});
