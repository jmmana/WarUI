import type { FieldsHost } from './features.js';
import type { WarColorPickerColor } from './color.js';
import { contrastRatio } from './intel.js';

type Rec = Record<string, unknown>;

export const rec = (host: FieldsHost) => host as unknown as Rec;

export const num = (host: FieldsHost, name: string, fallback: number) => {
  const v = rec(host)[name];
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
};

export type Full = Required<WarColorPickerColor>;

export const full = (host: FieldsHost, c: unknown, fallback: Full): Full => {
  const parsed = c === undefined ? undefined : host.parseAny(c as string);
  return parsed
    ? { h: parsed.h, s: parsed.s, v: parsed.v, a: parsed.a ?? 1 }
    : fallback;
};

/** Default background: white, assembled at runtime. */
const WHITE: Full = { h: 0, s: 0, v: 100, a: 1 };


const MESSAGES: Record<string, string> = {
  contrast: 'Contrast {ratio} to 1',
  pass: 'passes',
  fail: 'fails',
  eyedropper: 'Pick a color from the screen',
  unsupported: 'The eyedropper is not available in this browser.',
};

export const say = (
  host: FieldsHost,
  key: string,
  values: Record<string, unknown> = {},
) => {
  const custom = (rec(host).messages as Record<string, string> | undefined)?.[
    key
  ];
  return (custom ?? MESSAGES[key] ?? key).replace(
    /\{(\w+)\}/g,
    (_m, k: string) => String((values[k] as string | number | undefined) ?? ''),
  );
};

export const digits = (host: FieldsHost) =>
  Math.min(6, Math.max(0, Math.trunc(num(host, 'contrastPrecision', 2))));

export const showRatio = (host: FieldsHost, ratio: number) => {
  const text = ratio.toFixed(digits(host));
  const locale = rec(host).locale as string | undefined;
  if (!locale) return text;
  try {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: digits(host),
      maximumFractionDigits: digits(host),
    }).format(Number(text));
  } catch {
    return text;
  }
};


export interface Reference {
  color: Full;
  label: string;
}

export function references(host: FieldsHost): Reference[] {
  const list = rec(host).contrastBackgrounds as
    | (string | { color: string | WarColorPickerColor; label?: string })[]
    | undefined;
  if (list?.length)
    return list.map((entry, i) => {
      const input =
        typeof entry === 'string' || !('color' in entry)
          ? { color: entry }
          : entry;
      return {
        color: full(host, input.color, WHITE),
        label: input.label ?? `Background ${i + 1}`,
      };
    });
  return [
    {
      color: full(host, rec(host).contrastBackground, WHITE),
      label: 'Background',
    },
  ];
}

export function ratioFor(
  host: FieldsHost,
  other: Full,
  color: Full = host.color,
): number {
  const role = rec(host).contrastRole === 'background';
  const mode =
    rec(host).contrastAlphaMode === 'composite' ? 'composite' : 'ignore';
  const backdrop = rec(host).contrastBackdrop;
  const b = backdrop === undefined ? undefined : full(host, backdrop, WHITE);
  return role
    ? contrastRatio(other, color, mode, b)
    : contrastRatio(color, other, mode, b);
}
