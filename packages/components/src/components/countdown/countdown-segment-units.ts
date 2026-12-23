/** Units, labels and templates of the segments; only the segments feature draws them. */
import { type CountdownUnit, type CountdownCell, type CountdownBreakdown, parseFraction } from './countdown-display.js';

const SIZE: Record<CountdownUnit, number> = { d: 86400, h: 3600, m: 60, s: 1 };

const ORDER: readonly CountdownUnit[] = ['d', 'h', 'm', 's'];

const LONG: Record<CountdownUnit, string> = {
  d: 'day',
  h: 'hour',
  m: 'minute',
  s: 'second',
};

/** Parses "d,h,m,s" style lists; keeps the canonical order and falls back to all four. */
export function parseUnits(value: unknown): CountdownUnit[] {
  if (typeof value !== 'string') return [...ORDER];
  const wanted = new Set(
    value
      .toLowerCase()
      .split(/[\s,]+/)
      .filter(Boolean),
  );
  const units = ORDER.filter((u) => wanted.has(u));
  return units.length ? units : [...ORDER];
}

/** Splits milliseconds across the shown units; the largest unit absorbs everything above it (totals stay exact). */
export function getBreakdown(
  ms: number,
  direction: 'down' | 'up',
  units: readonly CountdownUnit[],
  fraction: 0 | 1 | 2 | 3,
): CountdownBreakdown {
  const safe = Math.max(0, Number.isFinite(ms) ? ms : 0);
  const step = fraction === 0 ? 1000 : 10 ** (3 - fraction);
  const rounded =
    (direction === 'down' ? Math.ceil(safe / step) : Math.floor(safe / step)) *
    step;
  let rest = Math.floor(rounded / 1000);
  const cells = units.map((unit) => {
    const value = Math.floor(rest / SIZE[unit]);
    rest -= value * SIZE[unit];
    return { unit, value };
  });
  const digits = String(rounded % 1000).padStart(3, '0');
  return { cells, fraction: fraction ? digits.slice(0, fraction) : '' };
}

/** Drops leading zero units, always keeping the last one. */
export function getTrimmedSegments(cells: CountdownCell[]): CountdownCell[] {
  let i = 0;
  while (i < cells.length - 1 && cells[i]!.value === 0) i++;
  return cells.slice(i);
}

/** Localised unit name from Intl, such as "days" or "d". */
export function getUnitLabel(
  locale: string,
  unit: CountdownUnit,
  style: 'short' | 'long' | 'narrow',
  value: number,
): string {
  try {
    const parts = new Intl.NumberFormat(locale, {
      style: 'unit',
      unit: LONG[unit],
      unitDisplay: style,
    }).formatToParts(value);
    return (
      parts
        .filter((p) => p.type === 'unit')
        .map((p) => p.value)
        .join('')
        .trim() || LONG[unit]
    );
  } catch {
    return LONG[unit];
  }
}

const TOKEN = /\[([^\]]*)\]|(dd?|hh?|mm?|ss?|S{1,3})/g;

/** Units and fraction digits a template needs; unknown letters are plain text. */
export function getTemplateNeeds(template: string): {
  units: CountdownUnit[];
  fraction: 0 | 1 | 2 | 3;
} {
  const found = new Set<CountdownUnit>();
  let fraction = 0;
  for (const m of template.matchAll(TOKEN)) {
    const token = m[2];
    if (!token) continue;
    if (token[0] === 'S') fraction = Math.max(fraction, token.length);
    else found.add(token[0] as CountdownUnit);
  }
  const units = ORDER.filter((u) => found.has(u));
  return {
    units: units.length ? units : [...ORDER],
    fraction: parseFraction(fraction),
  };
}

/** Renders a template such as `hh:mm:ss.S`; `[text]` is literal, unknown tokens stay as written. */
export function renderTemplate(
  template: string,
  result: CountdownBreakdown,
): string {
  const value = (u: CountdownUnit): number =>
    result.cells.find((c) => c.unit === u)?.value ?? 0;
  return template.replace(TOKEN, (_all, literal: string | undefined, token) => {
    if (literal !== undefined) return literal;
    const t = token as string;
    if (t[0] === 'S')
      return result.fraction.padEnd(t.length, '0').slice(0, t.length);
    const n = value(t[0] as CountdownUnit);
    return t.length === 2 ? String(n).padStart(2, '0') : String(n);
  });
}
