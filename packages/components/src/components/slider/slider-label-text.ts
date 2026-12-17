import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';

function segmentGraphemes(text: string, locale: string): string[] {
  try {
    const IntlAny = Intl as unknown as {
      Segmenter?: new (
        loc: string,
        opts: { granularity: 'grapheme' | 'word' },
      ) => { segment(input: string): Iterable<{ segment: string }> };
    };
    if (typeof IntlAny.Segmenter === 'function') {
      const seg = new IntlAny.Segmenter(resolveLocale(locale), {
        granularity: 'grapheme',
      });
      return Array.from(seg.segment(text), (s) => s.segment);
    }
  } catch {
    // Fallback to code points.
  }
  return Array.from(text);
}


/**
 * Truncates mixed-direction or complex-script text in the middle on grapheme
 * cluster boundaries so neither surrogate pairs nor joined letters tear.
 */
export function truncateBidiMiddle(
  text: string,
  maxLength: number,
  locale = 'en',
): string {
  if (!text || !Number.isFinite(maxLength) || maxLength <= 0) return text;
  const limit = Math.max(3, Math.floor(maxLength));
  const graphemes = segmentGraphemes(text, locale);
  if (graphemes.length <= limit) return text;
  const keep = limit - 1;
  const headCount = Math.ceil(keep / 2);
  const tailCount = Math.floor(keep / 2);
  const head = graphemes.slice(0, headCount).join('');
  const tail = tailCount > 0 ? graphemes.slice(-tailCount).join('') : '';
  return `${head}…${tail}`;
}


/** Shortens long labels using locale-aware word/grapheme segmentation. */
export function abbreviateSliderLabel(
  label: string,
  locale = 'en',
  maxLength = 12,
): string {
  const trimmed = label.trim();
  if (!trimmed) return label;
  const limit = Math.max(3, Math.floor(maxLength));
  const graphemes = segmentGraphemes(trimmed, locale);
  if (graphemes.length <= limit) return trimmed;

  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const compact = words
      .map((w, idx) => {
        if (idx === words.length - 1) return w;
        const g = segmentGraphemes(w, locale);
        return `${g[0] ?? ''}.`;
      })
      .join(' ');
    if (segmentGraphemes(compact, locale).length <= limit) {
      return compact;
    }
  }

  return `${graphemes.slice(0, limit - 1).join('').trimEnd()}…`;
}


/** Compares two strings according to locale collation rules. */
export function compareSliderLabels(
  a: string,
  b: string,
  locale = 'en',
  options?: Intl.CollatorOptions,
): number {
  const resolved = resolveLocale(locale);
  try {
    return new Intl.Collator(resolved, options).compare(a, b);
  } catch {
    return a.localeCompare(b);
  }
}


/** Groups items by their locale-collated initial character/word bucket. */
export function groupSliderLabelsByLocale<T>(
  items: readonly T[],
  getLabel: (item: T) => string,
  locale = 'en',
  options?: Intl.CollatorOptions,
): Array<{ key: string; items: T[] }> {
  const resolved = resolveLocale(locale);
  const sorted = [...items].sort((a, b) =>
    compareSliderLabels(getLabel(a), getLabel(b), resolved, options),
  );
  const groups = new Map<string, T[]>();
  for (const item of sorted) {
    const raw = getLabel(item).trim();
    const first = segmentGraphemes(raw, resolved)[0]?.toLocaleUpperCase(resolved) || '#';
    let bucketKey = first;
    for (const existing of groups.keys()) {
      if (
        compareSliderLabels(existing, first, resolved, {
          sensitivity: 'base',
          ...options,
        }) === 0
      ) {
        bucketKey = existing;
        break;
      }
    }
    const list = groups.get(bucketKey);
    if (list) list.push(item);
    else groups.set(bucketKey, [item]);
  }
  return Array.from(groups.entries()).map(([key, list]) => ({
    key,
    items: list,
  }));
}


/** Resolves the regional first day of week (`1`=Mon .. `7`=Sun, `6`=Sat). */
export function getSliderWeekStart(locale = 'en'): number {
  const resolved = resolveLocale(locale);
  try {
    const loc = new Intl.Locale(resolved) as Intl.Locale & {
      getWeekInfo?: () => { firstDay?: number };
      weekInfo?: { firstDay?: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info && typeof info.firstDay === 'number') {
      return info.firstDay;
    }
  } catch {
    // Fallback below.
  }
  const region = new Intl.Locale(resolved).maximize().region ?? '';
  if (['SA', 'AE', 'EG', 'KW', 'QA', 'OM', 'BH', 'JO', 'SY', 'IQ'].includes(region)) {
    return 6;
  }
  if (['US', 'CA', 'JP', 'IL', 'BR', 'MX', 'TW', 'HK', 'PH', 'CO'].includes(region)) {
    return 7;
  }
  return 1;
}
