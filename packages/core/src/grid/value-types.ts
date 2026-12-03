import { formatOffset, formatWall } from '../datetime/codec.js';
import {
  instantToWall,
  isValidZone,
  offsetAt,
  partsToWall,
  resolveZone,
  wallToInstant,
  type OverlapPolicy,
} from '../datetime/zone.js';
import { GridConfigError } from './create-grid.js';

/** Error code of a failed coercion. */
export const TYPE_MISMATCH = 'TYPE_MISMATCH' as const;

export type ValueFieldType =
  'string' | 'int' | 'decimal' | 'bool' | 'date' | 'datetime' | 'enum' | 'uuid';

/** Declared type of a field. `enumValues` is required for enum fields. */
export interface ValueTypeSpec {
  readonly fieldType: ValueFieldType;
  readonly enumValues?: readonly string[];
}

/** Decimal field: carried as a canonical string such as "1000.50". */
export const decimal: ValueTypeSpec = Object.freeze({ fieldType: 'decimal' });
/** Datetime field: carried as an ISO string with an explicit offset. */
export const datetimeTz: ValueTypeSpec = Object.freeze({
  fieldType: 'datetime',
});

export interface CoerceOptions {
  /** Locale used to parse typed numbers. Defaults to en-US. */
  readonly locale?: string;
  /** Reject implicit conversions and locale input. Defaults to false. */
  readonly strict?: boolean;
  /** IANA zone (or 'local') for datetimes typed without an offset. Defaults to 'local'. */
  readonly zone?: string;
  /** Which occurrence of a repeated local time to use. Defaults to 'earlier'. */
  readonly overlap?: OverlapPolicy;
}

export type CoerceResult =
  | { readonly ok: true; readonly value: string | number | boolean }
  | {
      readonly ok: false;
      readonly code: typeof TYPE_MISMATCH;
      readonly message: string;
    };

const fail = (message: string): CoerceResult => ({
  ok: false,
  code: TYPE_MISMATCH,
  message,
});
const ok = (value: string | number | boolean): CoerceResult => ({
  ok: true,
  value,
});

const CANON_INT = /^-?(0|[1-9]\d*)$/;
const CANON_DECIMAL = /^-?(0|[1-9]\d*)(\.\d+)?$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATETIME =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})?$/;

function separators(locale: string): { group: string; decimal: string } {
  let group = ',';
  let dec = '.';
  try {
    for (const part of new Intl.NumberFormat(locale).formatToParts(-12345.6)) {
      if (part.type === 'group') group = part.value;
      if (part.type === 'decimal') dec = part.value;
    }
  } catch {
    // Unknown locale: keep en-US separators.
  }
  return { group, decimal: dec };
}

/** Parses typed locale text into a canonical decimal string, or undefined. */
export function parseLocaleDecimal(
  text: string,
  locale = 'en-US',
): string | undefined {
  const { group, decimal: dec } = separators(locale);
  let t = text.trim().replace(/\u2212/g, '-');
  if (!t) return undefined;
  t = /^\s$/u.test(group) ? t.replace(/\s/gu, '') : t.split(group).join('');
  if (dec !== '.') {
    if (t.includes('.')) return undefined;
    t = t.split(dec).join('.');
  }
  const m = /^([+-])?(\d*)(?:\.(\d+))?$/.exec(t);
  if (!m || (!m[2] && !m[3])) return undefined;
  const int = (m[2] ?? '').replace(/^0+(?=\d)/, '') || '0';
  const frac = m[3] ?? '';
  const zero = /^0+$/.test(int) && !/[1-9]/.test(frac);
  const neg = m[1] === '-' && !zero;
  return `${neg ? '-' : ''}${int}${frac ? `.${frac}` : ''}`;
}

function intResult(value: bigint): CoerceResult {
  const safe =
    value >= BigInt(Number.MIN_SAFE_INTEGER) &&
    value <= BigInt(Number.MAX_SAFE_INTEGER);
  return ok(safe ? Number(value) : value.toString());
}

/**
 * Coerces an input to the canonical value of a field type. Canonical values are
 * locale-neutral: decimals and unsafe integers are strings, datetimes carry an
 * explicit offset. Locale parsing applies to typed input only, and strict mode
 * accepts canonical values only.
 */
export function coerceValue(
  spec: ValueTypeSpec,
  input: unknown,
  options: CoerceOptions = {},
): CoerceResult {
  const strict = options.strict === true;
  const locale = options.locale ?? 'en-US';
  const type: string = spec.fieldType;
  switch (type) {
    case 'string':
      if (typeof input === 'string') return ok(input);
      if (strict) return fail('Expected a string');
      return typeof input === 'number' ||
        typeof input === 'bigint' ||
        typeof input === 'boolean'
        ? ok(String(input))
        : fail('Expected a string');
    case 'bool': {
      if (typeof input === 'boolean') return ok(input);
      if (strict || typeof input !== 'string')
        return fail('Expected a boolean');
      const t = input.trim().toLowerCase();
      if (t === 'true' || t === '1') return ok(true);
      if (t === 'false' || t === '0') return ok(false);
      return fail('Expected true or false');
    }
    case 'int': {
      if (typeof input === 'bigint') return intResult(input);
      if (typeof input === 'number')
        return Number.isSafeInteger(input)
          ? ok(input)
          : fail('Expected a safe integer. Pass larger integers as strings');
      if (typeof input !== 'string') return fail('Expected an integer');
      const canon = strict
        ? CANON_INT.test(input)
          ? input
          : undefined
        : parseLocaleDecimal(input, locale);
      if (canon === undefined || canon.includes('.'))
        return fail('Expected an integer');
      return intResult(BigInt(canon));
    }
    case 'decimal': {
      if (typeof input === 'string') {
        if (strict)
          return CANON_DECIMAL.test(input)
            ? ok(input)
            : fail('Expected a canonical decimal string');
        const canon = parseLocaleDecimal(input, locale);
        return canon === undefined ? fail('Expected a decimal') : ok(canon);
      }
      if (strict) return fail('Expected a decimal string');
      if (typeof input === 'bigint') return ok(input.toString());
      if (typeof input === 'number' && Number.isFinite(input)) {
        const s = String(input);
        return CANON_DECIMAL.test(s)
          ? ok(s)
          : fail('Expected a decimal without exponent');
      }
      return fail('Expected a decimal');
    }
    case 'date': {
      if (typeof input !== 'string') return fail('Expected a date string');
      const t = strict ? input : input.trim();
      const m = DATE.exec(t);
      if (
        !m ||
        partsToWall({
          year: Number(m[1]),
          month: Number(m[2]),
          day: Number(m[3]),
        }) === undefined
      )
        return fail('Expected a date as YYYY-MM-DD');
      return ok(t);
    }
    case 'datetime': {
      if (typeof input !== 'string') return fail('Expected a datetime string');
      const m = DATETIME.exec(strict ? input : input.trim());
      const wall = m
        ? partsToWall({
            year: Number(m[1]),
            month: Number(m[2]),
            day: Number(m[3]),
            hour: Number(m[4]),
            minute: Number(m[5]),
            second: Number(m[6] ?? 0),
          })
        : undefined;
      if (!m || wall === undefined)
        return fail(
          'Expected a datetime as YYYY-MM-DDTHH:mm:ss with an offset',
        );
      const frac = m[7] ? m[7].padEnd(4, '0') : '';
      const suffix = m[8];
      if (suffix !== undefined) {
        const base = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6] ?? '00'}`;
        return ok(`${base}${frac}${suffix === 'Z' ? '+00:00' : suffix}`);
      }
      if (strict) return fail('A datetime requires an explicit offset');
      const zone = resolveZone(options.zone);
      if (!isValidZone(zone))
        throw new GridConfigError('zone', `unknown time zone "${zone}"`);
      const ms = wallToInstant(
        wall + Number(m[7] ? m[7].padEnd(4, '0').slice(1) : 0),
        zone,
        options.overlap ?? 'earlier',
      );
      const text = formatWall(
        instantToWall(ms, zone),
        m[7] ? 'millisecond' : 'second',
      );
      return ok(`${text}${formatOffset(offsetAt(ms, zone))}`);
    }
    case 'enum': {
      const values = spec.enumValues;
      if (!Array.isArray(values) || values.length === 0)
        throw new GridConfigError('enumValues', 'expected a non-empty array');
      return typeof input === 'string' && values.includes(input)
        ? ok(input)
        : fail('Value is not one of the declared enumValues');
    }
    case 'uuid':
      return typeof input === 'string' && UUID.test(input.trim())
        ? ok(input.trim().toLowerCase())
        : fail('Expected a UUID');
    default:
      throw new GridConfigError('fieldType', `unknown field type "${type}"`);
  }
}

/** Checks a locale-neutral value, for example in a query AST. Equivalent to strict coercion. */
export function validateTypedValue(
  spec: ValueTypeSpec,
  value: unknown,
): CoerceResult {
  return coerceValue(spec, value, { strict: true });
}
