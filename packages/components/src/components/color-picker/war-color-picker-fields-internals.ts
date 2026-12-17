import type { FieldsHost } from './features.js';
import { roundTo, asciiDigits, type WarColorPickerEntryReason, DEFAULT_MESSAGES } from './fields-entry.js';
import type { WarColorPickerColor } from './color.js';
import type { WarColorPickerChannelModel, WarColorPickerCommitOn, WarColorPickerAlphaFormat } from './war-color-picker-fields-models.js';
import { field } from './war-color-picker-fields-input.js';

/** Draft text of the field being edited, with the model text it started from. */
interface Draft {
  text: string;
  base: string;
}

const drafts = new WeakMap<FieldsHost, Map<string, Draft>>();

export const draftsOf = (host: FieldsHost) => {
  let map = drafts.get(host);
  if (!map) drafts.set(host, (map = new Map<string, Draft>()));
  return map;
};


type Rec = Record<string, unknown>;

export const rec = (host: FieldsHost) => host as unknown as Rec;

export const opt = <T>(host: FieldsHost, name: string, fallback: T): T =>
  (rec(host)[name] as T | undefined) ?? fallback;

export const num = (host: FieldsHost, name: string, fallback: number) => {
  const v = rec(host)[name];
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
};

export const opts = (host: FieldsHost) => ({
  model: opt<WarColorPickerChannelModel>(host, 'channelModel', 'rgb'),
  commitOn: opt<WarColorPickerCommitOn>(host, 'commitOn', 'enter+blur'),
  alphaFormat: opt<WarColorPickerAlphaFormat>(host, 'alphaFormat', 'percent'),
});


export const decimalOf = (host: FieldsHost): string | undefined => {
  const locale = rec(host).locale as string | undefined;
  if (!locale) return undefined;
  try {
    return new Intl.NumberFormat(locale)
      .formatToParts(1.5)
      .find((p) => p.type === 'decimal')?.value;
  } catch {
    return undefined;
  }
};

/** Number text in the picker locale, rounded to the display precision. */
export const showNumber = (host: FieldsHost, n: number, digits: number): string => {
  const shown = roundTo(n, digits);
  const locale = rec(host).locale as string | undefined;
  if (!locale) return String(shown);
  try {
    return new Intl.NumberFormat(locale, {
      useGrouping: false,
      maximumFractionDigits: digits,
      ...(rec(host).numberFormat as Intl.NumberFormatOptions | undefined),
    }).format(shown);
  } catch {
    return String(shown);
  }
};

export const readNumber = (host: FieldsHost, text: string): number => {
  const decimal = decimalOf(host);
  const ascii = asciiDigits(text);
  return Number(
    decimal && decimal !== '.' ? ascii.replace(decimal, '.') : ascii,
  );
};

export const precisionOf = (host: FieldsHost, fallback: number) =>
  Math.min(8, Math.max(0, Math.trunc(num(host, 'displayPrecision', fallback))));


export interface Fail {
  reason: WarColorPickerEntryReason;
  message?: string;
}

export interface Problem {
  reason: WarColorPickerEntryReason;
  message: string;
  base: string;
}

const problems = new WeakMap<FieldsHost, Map<string, Problem>>();

export const problemsOf = (host: FieldsHost) => {
  let map = problems.get(host);
  if (!map) problems.set(host, (map = new Map<string, Problem>()));
  return map;
};

export function report(
  host: FieldsHost,
  key: string,
  text: string,
  fail: Fail,
  base: string,
): void {
  const messages = opt<Record<string, string>>(host, 'validationMessages', {});
  const message =
    fail.message ?? messages[fail.reason] ?? DEFAULT_MESSAGES[fail.reason];
  problemsOf(host).set(key, { reason: fail.reason, message, base });
  if (opt<string>(host, 'invalidBehavior', 'revert') === 'keep')
    draftsOf(host).set(key, { text, base });
  host.event('invalidInput', {
    value: text,
    field: key,
    reason: fail.reason,
    message,
  });
}

/** Runs the user validator on a parsed colour; a thrown error counts as invalid. */
export function check(
  host: FieldsHost,
  color: WarColorPickerColor,
  field: string,
): Fail | undefined {
  const validate = opt<
    | ((color: WarColorPickerColor, info: { field: string }) => unknown)
    | undefined
  >(host, 'validate', undefined);
  if (!validate) return undefined;
  try {
    const message = validate(color, { field });
    return message
      ? {
          reason: 'custom',
          message: typeof message === 'string' ? message : 'invalid',
        }
      : undefined;
  } catch {
    return { reason: 'validate-error' };
  }
}


export interface Spec {
  key: string;
  label: string;
  title: string;
  model: string;
  enter: (text: string) => Fail | undefined;
  /** Colour an intermediate text would give, for the live update mode. */
  preview?: (text: string) => WarColorPickerColor | undefined;
  /** Numeric fields only: step size, bounds and wrapping in display units. */
  numeric?: { unit: number; min: number; max: number; wrap: boolean };
}
