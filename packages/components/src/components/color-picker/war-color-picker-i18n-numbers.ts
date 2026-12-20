import { rec, str, lc } from './war-color-picker-i18n-internals.js';
import { localeOf, getMessage } from './war-color-picker-i18n-messages.js';

/* ---- numbers, percent and hue units (COLO-A09-F04..F07, F18) ---- */
const ZEROS: Record<string, number> = {
  arab: 0x660,
  arabext: 0x6f0,
  deva: 0x966,
  beng: 0x9e6,
  thai: 0xe50,
  fullwide: 0xff10,
};

function numberLocale(host: object): string {
  const ns = rec(host).numberingSystem;
  const loc = localeOf(host);
  return typeof ns === 'string' && ns && !loc.includes('-u-')
    ? `${loc}-u-nu-${ns}`
    : loc;
}

const digitsOf = (host: object): number => {
  const r = rec(host);
  const n = Number(
    typeof r.precision === 'number' ? r.precision : (r.displayPrecision ?? 2),
  );
  return Number.isFinite(n) ? Math.min(20, Math.max(0, Math.round(n))) : 2;
};

/** Number text in the picker locale; the emitted value stays a plain number. */
export function formatNumber(
  host: object,
  n: number,
  extra: Intl.NumberFormatOptions = {},
): string {
  const r = rec(host);
  try {
    return new Intl.NumberFormat(numberLocale(host), {
      maximumFractionDigits: digitsOf(host),
      useGrouping: r.useGrouping === true,
      ...(r.numberFormat as Intl.NumberFormatOptions | undefined),
      ...extra,
    }).format(n);
  } catch {
    return String(n);
  }
}

function separators(host: object): { decimal: string; group: string } {
  try {
    const parts = new Intl.NumberFormat(localeOf(host)).formatToParts(
      1234567.5,
    );
    return {
      decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
      group: parts.find((p) => p.type === 'group')?.value ?? ',',
    };
  } catch {
    return { decimal: '.', group: ',' };
  }
}

/** Replaces native digits (any known numbering system) with ASCII digits. */
export function asciiDigitsOf(text: string): string {
  let out = '';
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    const zero = Object.values(ZEROS).find((z) => cp >= z && cp <= z + 9);
    out += zero === undefined ? ch : String(cp - zero);
  }
  return out;
}

/** Parses a number typed in the picker locale; undefined when it is not valid. */
export function parseNumber(host: object, text: string): number | undefined {
  const custom = rec(host).parseNumber;
  if (typeof custom === 'function') {
    const out = (custom as (t: string, l: string) => number | undefined)(
      text,
      localeOf(host),
    );
    return typeof out === 'number' && Number.isFinite(out) ? out : undefined;
  }
  let t = text.trim().replace(/[\s  ]/g, '');
  if (rec(host).acceptNativeDigits !== false || rec(host).numberingSystem)
    t = asciiDigitsOf(t);
  else if (/[^\d.,+\-٫٬]/.test(t)) return undefined;
  const { decimal, group } = separators(host);
  const leniency = str(rec(host).numberInputLeniency, 'accept-dot');
  t = t.replaceAll('٫', ',').replaceAll('٬', ',');
  if (leniency === 'any') {
    const last = Math.max(t.lastIndexOf('.'), t.lastIndexOf(','));
    t =
      last < 0
        ? t
        : t.slice(0, last).replace(/[.,]/g, '') + '.' + t.slice(last + 1);
  } else {
    if (t.includes(group) && group !== decimal) t = t.replaceAll(group, '');
    if (t.includes(decimal) && decimal !== '.') t = t.replace(decimal, '.');
    else if (decimal !== '.' && t.includes('.') && leniency === 'strict')
      return undefined;
    else if (decimal !== ',' && t.includes(',') && leniency === 'strict')
      return undefined;
  }
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(t)) return undefined;
  const n = Number(t);
  return Number.isFinite(n) ? n : undefined;
}

/** Percent text; fraction mode shows 0-1 values and showUnits=false omits the sign. */
export function formatPercent(host: object, fraction: number): string {
  const r = rec(host);
  if (r.percentDisplay === 'fraction')
    return formatNumber(host, fraction, { maximumFractionDigits: 2 });
  if (r.showUnits === false)
    return formatNumber(host, fraction * 100, {
      maximumFractionDigits: Math.min(digitsOf(host), 1),
    });
  return formatNumber(host, fraction, {
    style: 'percent',
    maximumFractionDigits: Math.min(digitsOf(host), 1),
  });
}

/** Parses a percentage with or without the unit; returns a 0-1 fraction. */
export function parsePercent(host: object, text: string): number | undefined {
  const n = parseNumber(host, text.replace(/[%٪﹪％]/g, ''));
  if (n === undefined) return undefined;
  const hasUnit = /[%٪﹪％]/.test(text);
  return hasUnit || rec(host).percentDisplay !== 'fraction' ? n / 100 : n;
}

export type HueUnit = 'deg' | 'rad' | 'grad' | 'turn';

const UNIT_PER_DEG: Record<HueUnit, number> = {
  deg: 1,
  rad: Math.PI / 180,
  grad: 400 / 360,
  turn: 1 / 360,
};

const unitOf = (host: object): HueUnit => {
  const u = rec(host).hueUnit;
  return u === 'rad' || u === 'grad' || u === 'turn' ? u : 'deg';
};

/** Hue text in the active unit, with a symbol or localized word. */
export function formatHue(host: object, degrees: number): string {
  const r = rec(host);
  const unit = unitOf(host);
  const value = degrees * UNIT_PER_DEG[unit];
  const digits = unit === 'rad' || unit === 'turn' ? 3 : digitsOf(host);
  const num = formatNumber(host, value, { maximumFractionDigits: digits });
  if (r.showUnits === false) return num;
  const word = r.degreeStyle === 'word';
  if (unit === 'deg') {
    try {
      return new Intl.NumberFormat(numberLocale(host), {
        style: 'unit',
        unit: 'degree',
        unitDisplay: word ? 'long' : 'narrow',
        maximumFractionDigits: digits,
      }).format(value);
    } catch {
      return `${num}°`;
    }
  }
  return `${num} ${word ? getMessage(host, `unit.${unit}.word`) : unit}`;
}

/** Parses hue text with any supported unit suffix and converts to degrees. */
export function parseHue(host: object, text: string): number | undefined {
  const m = /^\s*([^a-z°º \s]*[\d\p{Nd}][^a-z°º\s]*)\s*(.*?)\s*$/iu.exec(text);
  if (!m) return undefined;
  const n = parseNumber(host, m[1]!);
  if (n === undefined) return undefined;
  const suffix = lc(m[2]!);
  let unit: HueUnit | undefined;
  if (suffix === '') unit = unitOf(host);
  else if (
    /^(°|º|deg|degree|degrees|grad\.?$)/.test(suffix) &&
    suffix !== 'grad'
  )
    unit = 'deg';
  else if (suffix.startsWith('rad')) unit = 'rad';
  else if (suffix === 'grad' || suffix === 'gon' || suffix === 'grade')
    unit =
      suffix === 'grad' && localeOf(host).startsWith('de') ? 'deg' : 'grad';
  else if (suffix.startsWith('turn')) unit = 'turn';
  else {
    for (const u of ['deg', 'rad', 'grad', 'turn'] as const)
      if (lc(getMessage(host, `unit.${u}.word`)) === suffix) unit = u;
  }
  return unit ? n / UNIT_PER_DEG[unit] : undefined;
}
