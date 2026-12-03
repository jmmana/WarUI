/** Pure helpers of WarButtonGroup behaviour: badges, safe links, descriptions and timing. */

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:', 'sms:']);

/** True when `href` is a relative URL or uses a safe protocol (never `javascript:` or `data:`). */
export function isSafeHref(href: string | null | undefined): boolean {
  if (href === null || href === undefined) return false;
  const text = href.trim();
  if (text === '') return true;
  try {
    return SAFE_PROTOCOLS.has(new URL(text, 'https://war.invalid/').protocol);
  } catch {
    return false;
  }
}

/** True when a link opens another browsing context. */
export function opensNewTab(target: string | null | undefined): boolean {
  return (target ?? '').trim().toLowerCase() === '_blank';
}

/**
 * Text of a badge. Numbers above `max` show as `max+`; negative or fractional
 * numbers are normalised; text is trimmed and cut at 12 characters. Empty
 * values give no badge. The result is always plain text.
 */
export function badgeText(
  raw: string | null | undefined,
  max: number,
): string | undefined {
  const text = (raw ?? '').trim();
  if (text === '') return undefined;
  if (/^-?\d+(\.\d+)?$/.test(text)) {
    const count = Math.floor(Number(text));
    if (count < 0) return undefined;
    const limit = Number.isFinite(max) && max > 0 ? Math.floor(max) : 99;
    return count > limit ? `${limit}+` : String(count);
  }
  const chars = [...text];
  return chars.length > 12 ? `${chars.slice(0, 11).join('')}…` : text;
}

/** Joins the non-empty parts of an accessible description. */
export function joinDescription(
  parts: readonly (string | null | undefined)[],
): string | undefined {
  const text = parts
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join('. ');
  return text === '' ? undefined : text;
}

/** Repeat timing in ms; `reduced` motion keeps the interval from going below 250. */
export function repeatTiming(
  delay: number,
  interval: number,
  reduced: boolean,
): { delay: number; interval: number } {
  const ok = (
    value: number,
    min: number,
    max: number,
    fallback: number,
  ): number =>
    Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
  const base = ok(interval, 30, 5000, 100);
  return {
    delay: ok(delay, 0, 5000, 500),
    interval: reduced ? Math.max(base, 250) : base,
  };
}

/** Upper bound of automatic repeats per press. */
export const MAX_REPEATS = 10_000;

export const CONTENT_OVERFLOWS = ['none', 'ellipsis', 'wrap'] as const;
export const CONFIRM_MODES = ['inline', 'popover'] as const;

export type ActionStatus = 'success' | 'error' | 'timeout' | 'abort';
