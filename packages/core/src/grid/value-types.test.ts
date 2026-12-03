import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  TYPE_MISMATCH,
  coerceValue,
  datetimeTz,
  decimal,
  validateTypedValue,
} from './value-types.js';

const value = (r: ReturnType<typeof coerceValue>) => (r.ok ? r.value : r.code);

it('parses decimals by locale into canonical strings', () => {
  expect(value(coerceValue(decimal, '1,000.50'))).toBe('1000.50');
  expect(value(coerceValue(decimal, '1.000,50', { locale: 'de-DE' }))).toBe(
    '1000.50',
  );
  expect(value(coerceValue(decimal, '1 000,5', { locale: 'fr-FR' }))).toBe(
    '1000.5',
  );
  expect(value(coerceValue(decimal, '-0.00'))).toBe('0.00');
  expect(value(coerceValue(decimal, 'abc'))).toBe(TYPE_MISMATCH);
  expect(value(coerceValue(decimal, '1,5,5', { locale: 'de-DE' }))).toBe(
    TYPE_MISMATCH,
  );
});

it('round-trips decimals without precision loss', () => {
  const a = coerceValue(decimal, '0.1');
  const b = coerceValue(decimal, '0.2');
  expect(a).toEqual({ ok: true, value: '0.1' });
  expect(b).toEqual({ ok: true, value: '0.2' });
  const long = '12345678901234567890.123456789012345678';
  expect(value(validateTypedValue(decimal, long))).toBe(long);
  expect(value(coerceValue(decimal, 0.1 + 0.2))).toBe('0.30000000000000004');
  expect(JSON.parse(JSON.stringify({ v: long }))).toEqual({ v: long });
});

it('rejects implicit conversions in strict mode', () => {
  const strict = { strict: true };
  expect(value(coerceValue(decimal, '1,000.50', strict))).toBe(TYPE_MISMATCH);
  expect(value(coerceValue(decimal, 1.5, strict))).toBe(TYPE_MISMATCH);
  expect(value(coerceValue(decimal, '1000.50', strict))).toBe('1000.50');
  expect(value(coerceValue({ fieldType: 'bool' }, 'true', strict))).toBe(
    TYPE_MISMATCH,
  );
  expect(value(coerceValue({ fieldType: 'string' }, 5, strict))).toBe(
    TYPE_MISMATCH,
  );
  expect(value(coerceValue({ fieldType: 'string' }, 5))).toBe('5');
});

it('handles integers beyond the safe range', () => {
  const int = { fieldType: 'int' } as const;
  expect(value(coerceValue(int, '1,234'))).toBe(1234);
  expect(value(coerceValue(int, '9007199254740993'))).toBe('9007199254740993');
  expect(value(coerceValue(int, 9007199254740993n))).toBe('9007199254740993');
  expect(value(coerceValue(int, 2 ** 60))).toBe(TYPE_MISMATCH);
  expect(value(coerceValue(int, '1.5'))).toBe(TYPE_MISMATCH);
  expect(value(coerceValue(int, '12', { strict: true }))).toBe(12);
});

it('requires an explicit offset and stores local input with one', () => {
  expect(
    value(coerceValue(datetimeTz, '2024-06-01T10:00', { zone: 'UTC' })),
  ).toBe('2024-06-01T10:00:00+00:00');
  expect(
    value(
      coerceValue(datetimeTz, '2024-06-01T10:00', { zone: 'America/New_York' }),
    ),
  ).toBe('2024-06-01T10:00:00-04:00');
  expect(value(coerceValue(datetimeTz, '2024-06-01T10:00Z'))).toBe(
    '2024-06-01T10:00:00+00:00',
  );
  expect(value(validateTypedValue(datetimeTz, '2024-06-01T10:00:00'))).toBe(
    TYPE_MISMATCH,
  );
  expect(
    value(validateTypedValue(datetimeTz, '2024-06-01T10:00:00+02:00')),
  ).toBe('2024-06-01T10:00:00+02:00');
  expect(value(coerceValue(datetimeTz, '2024-02-30T10:00Z'))).toBe(
    TYPE_MISMATCH,
  );
  expect(() =>
    coerceValue(datetimeTz, '2024-06-01T10:00', { zone: 'Nope/Zone' }),
  ).toThrow(GridConfigError);
});

it('resolves DST gaps and overlaps', () => {
  const zone = 'America/New_York';
  expect(value(coerceValue(datetimeTz, '2024-03-10T02:30', { zone }))).toBe(
    '2024-03-10T03:30:00-04:00',
  );
  expect(value(coerceValue(datetimeTz, '2024-11-03T01:30', { zone }))).toBe(
    '2024-11-03T01:30:00-04:00',
  );
  expect(
    value(
      coerceValue(datetimeTz, '2024-11-03T01:30', { zone, overlap: 'later' }),
    ),
  ).toBe('2024-11-03T01:30:00-05:00');
});

it('validates enums, dates, uuids', () => {
  const status = { fieldType: 'enum', enumValues: ['open', 'closed'] } as const;
  expect(value(coerceValue(status, 'open'))).toBe('open');
  expect(value(coerceValue(status, 'opened'))).toBe(TYPE_MISMATCH);
  expect(() => coerceValue({ fieldType: 'enum' }, 'x')).toThrow(
    GridConfigError,
  );
  const date = { fieldType: 'date' } as const;
  expect(value(coerceValue(date, '2024-02-29'))).toBe('2024-02-29');
  expect(value(coerceValue(date, '2023-02-29'))).toBe(TYPE_MISMATCH);
  const uuid = { fieldType: 'uuid' } as const;
  expect(value(coerceValue(uuid, '123E4567-E89B-12D3-A456-426614174000'))).toBe(
    '123e4567-e89b-12d3-a456-426614174000',
  );
  expect(value(coerceValue(uuid, 'nope'))).toBe(TYPE_MISMATCH);
  expect(() => coerceValue({ fieldType: 'x' as never }, 1)).toThrow(
    GridConfigError,
  );
});
