import { tryParseColor, meetsContrast, contrastRatio } from './color-utils.js';
import { serializeColor } from './color.js';

/* ---- WarForm validators (F11) ---- */
export interface ValidationResult {
  valid: boolean;
  code?: string;
  message?: string;
}

export type Validator = (value: string | null | undefined) => ValidationResult;

export const validationMessages: Record<string, string> = {
  required: 'A color is required.',
  invalid: 'Enter a valid color.',
  inPalette: 'Choose a color from the palette.',
  noAlpha: 'Transparent colors are not allowed.',
  minContrast: 'The color does not have enough contrast.',
};

const ok: ValidationResult = { valid: true };

const bad = (
  code: string,
  messages?: Record<string, string>,
): ValidationResult => ({
  valid: false,
  code,
  message: (messages ?? validationMessages)[code] ?? validationMessages[code],
});

export const validators = {
  required:
    (messages?: Record<string, string>): Validator =>
    (v) =>
      v === null || v === undefined || v === ''
        ? bad('required', messages)
        : ok,
  inPalette: (
    palette: readonly string[],
    messages?: Record<string, string>,
  ): Validator => {
    const set = new Set(palette.map((p) => serializeColorSafe(p)));
    return (v) =>
      !v || set.has(serializeColorSafe(v)) ? ok : bad('inPalette', messages);
  },
  noAlpha:
    (messages?: Record<string, string>): Validator =>
    (v) => {
      const r = v ? tryParseColor(v) : undefined;
      return r?.ok && r.color.a < 1 ? bad('noAlpha', messages) : ok;
    },
  minContrast:
    (
      against: string,
      level: 'AA' | 'AAA' = 'AA',
      messages?: Record<string, string>,
    ): Validator =>
    (v) => {
      const r = v ? tryParseColor(v) : undefined;
      return r?.ok && !meetsContrast(contrastRatio(r.color, against), level)
        ? bad('minContrast', messages)
        : ok;
    },
};

function serializeColorSafe(text: string): string {
  const r = tryParseColor(text);
  return r.ok ? serializeColor(r.color, 'hex') : text;
}

/** Runs validators in order and stops at the first failure. */
export const composeValidators =
  (...list: Validator[]): Validator =>
  (v) => {
    const r = tryParseColor(v ?? '');
    if (v && !r.ok) return bad('invalid');
    for (const fn of list) {
      const out = fn(v);
      if (!out.valid) return out;
    }
    return ok;
  };
