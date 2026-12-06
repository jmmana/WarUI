import { GridConfigError } from './create-grid.js';
import { parseNumber } from './number-parse.js';

export interface NumberEditorParams {
  readonly min?: number;
  readonly max?: number;
  /** Arrow key increment. Defaults to 1. Shift multiplies it by 10. */
  readonly step?: number;
  /** Decimal places kept. Values are rounded half away from zero. Defaults to unlimited. */
  readonly precision?: number;
  /** BCP 47 locale used to parse typed text. Defaults to en-US. */
  readonly locale?: string;
  /** An empty input commits null. Defaults to false. */
  readonly allowNull?: boolean;
  /** Clamp out-of-range values instead of rejecting them. Defaults to false. */
  readonly clamp?: boolean;
}

export type NumberEditorErrorCode =
  | 'empty'
  | 'invalid'
  | 'ambiguous'
  | 'mixed-separators'
  | 'unexpected-symbol'
  | 'unsafe'
  | 'min'
  | 'max';

export type NumberEditorResult =
  | {
      readonly ok: true;
      readonly value: number | null;
      readonly clamped: boolean;
    }
  | {
      readonly ok: false;
      readonly code: NumberEditorErrorCode;
      readonly message: string;
    };

export interface NumberEditorAria {
  readonly role: 'spinbutton';
  readonly 'aria-valuemin'?: number;
  readonly 'aria-valuemax'?: number;
  readonly 'aria-valuenow'?: number;
}

export interface NumberEditor {
  /** Parses and validates typed text. The value is a number, or null when allowed. */
  parse(text: string): NumberEditorResult;
  /** ArrowUp (direction 1) or ArrowDown (-1). Shift multiplies the step by 10. The result is always kept in range. */
  step(
    current: string | number | null | undefined,
    direction: 1 | -1,
    shift?: boolean,
  ): NumberEditorResult;
  /** Text for an editor input, in the configured locale. */
  format(value: number | null | undefined): string;
  /** Attributes for the spinbutton element. */
  getAria(value?: number | null): NumberEditorAria;
  /** Mouse wheel never changes the value: call preventDefault on wheel events. */
  handleWheel(event: { preventDefault(): void }): void;
}

const scientific = /^(.*\d)\s*[eE]([+-]?\d+)$/u;

function decimals(value: number): number {
  const text = String(value);
  const exp = /e-(\d+)$/u.exec(text);
  if (exp) return Number(exp[1]);
  return text.split('.')[1]?.length ?? 0;
}

function round(value: number, places: number): number {
  const abs = Math.abs(value);
  const text = String(abs);
  const scaled = text.includes('e')
    ? Number(abs.toFixed(places))
    : Number(`${Math.round(Number(`${text}e${places}`))}e-${places}`);
  const result = value < 0 ? -scaled : scaled;
  return result === 0 ? 0 : result;
}

/** Creates a numeric editor model with locale-aware parsing, stepping, range rules and spinbutton attributes. */
export function createNumberEditor(
  params: NumberEditorParams = {},
): NumberEditor {
  const { min, max } = params;
  const stepSize = params.step ?? 1;
  const locale = params.locale ?? 'en-US';
  const allowNull = params.allowNull === true;
  const clamp = params.clamp === true;
  for (const [name, value] of [
    ['min', min],
    ['max', max],
  ] as const)
    if (value !== undefined && !Number.isFinite(value))
      throw new GridConfigError(
        `editorParams.${name}`,
        'expected a finite number',
      );
  if (min !== undefined && max !== undefined && min > max)
    throw new GridConfigError('editorParams.min', 'must not exceed max');
  if (!Number.isFinite(stepSize) || stepSize <= 0)
    throw new GridConfigError(
      'editorParams.step',
      'expected a positive number',
    );
  if (
    params.precision !== undefined &&
    (!Number.isInteger(params.precision) ||
      params.precision < 0 ||
      params.precision > 20)
  )
    throw new GridConfigError(
      'editorParams.precision',
      'expected an integer from 0 to 20',
    );
  parseNumber('1', locale);
  const precision = params.precision;
  const formatter = new Intl.NumberFormat(locale, {
    useGrouping: false,
    maximumFractionDigits: 20,
  });
  const fail = (
    code: NumberEditorErrorCode,
    message: string,
  ): NumberEditorResult => ({ ok: false, code, message });

  const finish = (raw: number): NumberEditorResult => {
    if (!Number.isFinite(raw) || Math.abs(raw) > Number.MAX_SAFE_INTEGER)
      return fail('unsafe', 'The number is too large');
    let value = precision === undefined ? raw : round(raw, precision);
    if (value === 0) value = 0;
    let clamped = false;
    if (min !== undefined && value < min) {
      if (!clamp) return fail('min', `Enter a value of at least ${min}`);
      value = min;
      clamped = true;
    }
    if (max !== undefined && value > max) {
      if (!clamp) return fail('max', `Enter a value of at most ${max}`);
      value = max;
      clamped = true;
    }
    return { ok: true, value, clamped };
  };

  const parse = (text: string): NumberEditorResult => {
    const t = String(text).trim();
    if (!t)
      return allowNull
        ? { ok: true, value: null, clamped: false }
        : fail('empty', 'Enter a number');
    const sci = scientific.exec(t);
    if (sci) {
      const mantissa = parseNumber(sci[1] as string, locale);
      if (!mantissa.ok) return fail(mantissa.code, mantissa.message);
      return finish(mantissa.value * 10 ** Number(sci[2]));
    }
    const parsed = parseNumber(t, locale);
    if (!parsed.ok) return fail(parsed.code, parsed.message);
    return finish(parsed.value);
  };

  return {
    parse,
    step(current, direction, shift = false) {
      let base = 0;
      if (typeof current === 'number') base = current;
      else if (typeof current === 'string' && current.trim()) {
        const parsed = parseNumber(current, locale);
        const sci = scientific.exec(current.trim());
        if (sci) {
          const m = parseNumber(sci[1] as string, locale);
          if (!m.ok) return fail(m.code, m.message);
          base = m.value * 10 ** Number(sci[2]);
        } else if (!parsed.ok) return fail(parsed.code, parsed.message);
        else base = parsed.value;
      }
      const size = stepSize * (shift ? 10 : 1);
      const places = Math.max(
        precision ?? 0,
        decimals(stepSize),
        decimals(base),
      );
      let next = round(base + direction * size, Math.min(places, 20));
      if (min !== undefined && next < min) next = min;
      if (max !== undefined && next > max) next = max;
      const result = finish(next);
      return result;
    },
    format: (value) =>
      value === null || value === undefined ? '' : formatter.format(value),
    getAria(value) {
      return {
        role: 'spinbutton',
        ...(min !== undefined && { 'aria-valuemin': min }),
        ...(max !== undefined && { 'aria-valuemax': max }),
        ...(typeof value === 'number' && { 'aria-valuenow': value }),
      };
    },
    handleWheel(event) {
      event.preventDefault();
    },
  };
}
