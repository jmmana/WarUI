import { describe, expect, it } from 'vitest';
import { coercePastedValue, validatePastedMatrix } from './typed-paste.js';

describe('typed paste', () => {
  it('coerces numbers with grouping and limits', () => {
    expect(coercePastedValue('1,234.5', { type: 'number' })).toEqual({
      ok: true,
      value: 1234.5,
    });
    expect(coercePastedValue('abc', { type: 'number' }).ok).toBe(false);
    expect(coercePastedValue('5', { type: 'number', min: 10 })).toMatchObject({
      ok: false,
    });
    expect(coercePastedValue('50', { type: 'number', max: 10 })).toMatchObject({
      ok: false,
    });
    expect(coercePastedValue('', { type: 'number' })).toEqual({
      ok: true,
      value: null,
    });
  });
  it('coerces booleans, dates and enums', () => {
    expect(coercePastedValue('Yes', { type: 'boolean' })).toEqual({
      ok: true,
      value: true,
    });
    expect(coercePastedValue('maybe', { type: 'boolean' }).ok).toBe(false);
    expect(coercePastedValue('2026-02-30', { type: 'date' }).ok).toBe(false);
    expect(coercePastedValue('2026-02-28', { type: 'date' })).toEqual({
      ok: true,
      value: '2026-02-28',
    });
    expect(
      coercePastedValue('open', { type: 'enum', options: ['Open', 'Closed'] }),
    ).toEqual({ ok: true, value: 'Open' });
    expect(coercePastedValue('x', { type: 'enum', options: ['Open'] }).ok).toBe(
      false,
    );
    expect(coercePastedValue('abcdef', { type: 'text', maxLength: 3 }).ok).toBe(
      false,
    );
  });
  it('validates a matrix and lists every error', () => {
    const r = validatePastedMatrix(
      [
        ['Ada', '31', 'yes'],
        ['Bob', 'x', 'no', 'extra'],
      ],
      [{ type: 'text' }, { type: 'number' }, { type: 'boolean' }],
    );
    expect(r.values).toEqual([
      ['Ada', 31, true],
      ['Bob', null, false, null],
    ]);
    expect(r.errors).toEqual([
      { row: 1, column: 1, reason: '"x" is not a number' },
    ]);
    expect(
      validatePastedMatrix([['5']], [{ type: 'text' }, { type: 'number' }], 1)
        .values,
    ).toEqual([[5]]);
  });
});
