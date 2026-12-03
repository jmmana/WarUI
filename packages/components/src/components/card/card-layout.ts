/** Pure helpers of the media and content layout of WarCard (CARD-A04). */

/**
 * Media URL that may be assigned to `src`, `poster` or `srcset`: http(s),
 * relative and `data:image/*` only. Everything else (`javascript:`, `blob:`,
 * `file:`, `data:text/html`...) yields `undefined`. Control characters and
 * spaces that browsers drop while parsing are removed before the check so
 * `java\tscript:` cannot slip through.
 */
export function safeMediaUrl(
  value: unknown,
  options: { images?: boolean } = {},
): string | undefined {
  if (typeof value !== 'string') return undefined;

  const url = value.trim();
  if (url === '') return undefined;
  // Everything before the first `:` that precedes any `/`, `?` or `#` is a
  // would-be scheme. Anything that is not a plain scheme token (control,
  // whitespace or format characters such as NBSP, BOM, U+2028, U+3000, tabs
  // or newlines browsers drop while parsing) is rejected.
  const colon = url.indexOf(':');
  const delimiter = url.search(/[/?#]/);
  if (colon !== -1 && (delimiter === -1 || colon < delimiter)) {
    const scheme = url.slice(0, colon);
    if (!/^[a-z][a-z0-9+.-]*$/i.test(scheme)) return undefined;
    const lower = scheme.toLowerCase();
    if (lower === 'http' || lower === 'https') return url;
    if (
      lower === 'data' &&
      options.images !== false &&
      /^data:image\/[a-z0-9.+-]+[;,]/i.test(url)
    )
      return url;
    return undefined;
  }
  return /[\u0000-\u001f\u007f-\u009f\p{Cf}\u2028\u2029]/u.test(url.slice(0, 1))
    ? undefined
    : url;
}

/** Keeps the safe candidates of a `srcset`; `undefined` when none remain. */
export function safeSrcset(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const kept: string[] = [];
  let index = 0;
  while (index < value.length) {
    while (index < value.length && /[\s,]/.test(value[index]!)) index++;
    const start = index;
    while (index < value.length && !/\s/.test(value[index]!)) index++;
    let url = value.slice(start, index);
    let descriptor = '';
    if (url.endsWith(',')) url = url.replace(/,+$/, '');
    else {
      const from = index;
      while (index < value.length && value[index] !== ',') index++;
      descriptor = value.slice(from, index).trim();
    }
    const safe = safeMediaUrl(url);
    if (safe && /^(\d*\.?\d+[wx])?$/.test(descriptor))
      kept.push(`${safe} ${descriptor || '1x'}`);
  }
  return kept.length > 0 ? kept.join(', ') : undefined;
}

const LENGTH = /^\d*\.?\d+(px|rem|em|%|ch|vw|vh|vmin|vmax|cm|mm|in|pt)$/;

/** A plain number means pixels; only simple lengths and percentages pass. */
export function cssLength(value: unknown): string | undefined {
  const text =
    typeof value === 'string' || typeof value === 'number'
      ? String(value).trim()
      : '';
  if (/^\d*\.?\d+$/.test(text)) return Number(text) > 0 ? `${text}px` : '0';
  return LENGTH.test(text) ? text : undefined;
}

/** Number of lines to clamp to; 0, negatives and junk mean "no clamp". */
export function linesOf(value: unknown): number {
  const lines = Math.floor(Number(value));
  return Number.isFinite(lines) && lines > 0 ? Math.min(lines, 99) : 0;
}

export const OBJECT_FITS = [
  'cover',
  'contain',
  'fill',
  'none',
  'scale-down',
] as const;

const POSITION_TOKEN =
  /^(left|right|top|bottom|center|-?\d*\.?\d+(%|px|rem|em)?)$/i;

/** One to four keyword, percentage or length tokens (out-of-range values are legal). */
export function objectPositionOf(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const tokens = value.trim().split(/\s+/);
  return tokens.length >= 1 &&
    tokens.length <= 4 &&
    tokens.every((token) => POSITION_TOKEN.test(token))
    ? tokens.join(' ')
    : undefined;
}

export const ALIGNS = ['start', 'center', 'end'] as const;
export type CardAlign = (typeof ALIGNS)[number];

export function alignOf(value: unknown): CardAlign | undefined {
  const text = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return (ALIGNS as readonly string[]).includes(text)
    ? (text as CardAlign)
    : undefined;
}

export const FLEX_ALIGN: Readonly<Record<CardAlign, string>> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
};

/** Pixel width threshold; non-positive or invalid values switch the feature off. */
export function thresholdOf(value: unknown): number {
  const width = Number(value);
  return Number.isFinite(width) && width > 0 ? width : 0;
}

/** Size of the leading visual for the nearest `data-war-density` scope. */
export function leadingSize(host: Element): string {
  const scope = host
    .closest('[data-war-density]')
    ?.getAttribute('data-war-density');
  return scope === 'compact'
    ? '2rem'
    : scope === 'comfortable'
      ? '3rem'
      : '2.5rem';
}

/** Up to two initials of a name, used when an avatar image is missing. */
export function initialsOf(name: string): string {
  return Array.from(name.trim().split(/\s+/).filter(Boolean))
    .slice(0, 2)
    .map((part) => Array.from(part)[0]!.toUpperCase())
    .join('');
}

export interface CardMediaTrack {
  src: string;
  kind?: 'subtitles' | 'captions' | 'descriptions' | 'chapters' | 'metadata';
  srclang?: string;
  label?: string;
  default?: boolean;
}

export function prefersReducedMotion(): boolean {
  return (
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
