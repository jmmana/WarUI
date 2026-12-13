import { devWarn } from '../../base/dev-warn.js';
import type { WarAccordionData } from './war-accordion.js';

export type WarAccordionSortDirection = 'asc' | 'desc' | 'none';
export type WarAccordionCollatorOptions = Intl.CollatorOptions;
export type WarAccordionSortCompare = (
  a: WarAccordionData,
  b: WarAccordionData,
) => number;
export type WarAccordionContentDirMode = 'content-only' | 'whole-item';
export type WarAccordionHeaderTextOverflow = 'wrap' | 'ellipsis' | 'clamp';
export type WarAccordionWritingMode =
  'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
export type WarAccordionDirection = 'ltr' | 'rtl';
export interface WarAccordionHeaderMeta {
  count?: number;
  date?: Date | string | number;
}
export interface WarAccordionMetaFormat {
  number?: Intl.NumberFormatOptions;
  date?: Intl.DateTimeFormatOptions;
  dateStyle?: 'short' | 'medium' | 'long' | 'relative';
}
export type WarAccordionHeaderMetadata = Readonly<
  Record<string, WarAccordionHeaderMeta>
>;
export interface WarAccordionSortDetail {
  field: string;
  direction: WarAccordionSortDirection;
  locale: string;
}

export function accordionCollator(
  locale: string,
  options: WarAccordionCollatorOptions,
): Intl.Collator {
  try {
    if (!Intl.Collator.supportedLocalesOf(locale).length)
      devWarn(
        'war-accordion-list',
        `Unsupported sort locale: ${locale}; using runtime default.`,
      );
    return new Intl.Collator(locale, options);
  } catch {
    devWarn(
      'war-accordion-list',
      'Invalid collation options or locale; using defaults.',
    );
    try {
      return new Intl.Collator(locale);
    } catch {
      return new Intl.Collator('en');
    }
  }
}
const scalar = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean' ||
  typeof value === 'bigint'
    ? String(value)
    : '';
export function accordionSort(
  items: readonly WarAccordionData[],
  field: string,
  direction: WarAccordionSortDirection,
  collator: Intl.Collator,
  compare?: WarAccordionSortCompare,
): WarAccordionData[] {
  if (direction === 'none' || (!field && !compare)) return [...items];
  try {
    return [...items].sort((a, b) => {
      if (compare) return (direction === 'desc' ? -1 : 1) * compare(a, b);
      const left = a[field],
        right = b[field];
      if (left == null) return right == null ? 0 : 1;
      if (right == null) return -1;
      return (
        (direction === 'desc' ? -1 : 1) *
        collator.compare(scalar(left), scalar(right))
      );
    });
  } catch (error) {
    console.error(
      '[war-accordion-list] sortCompare failed; preserving source order.',
      error,
    );
    return [...items];
  }
}
export function accordionNumber(
  locale: string,
  value: number,
  numberingSystem: string,
  options: Intl.NumberFormatOptions = {},
): string {
  try {
    return new Intl.NumberFormat(locale, {
      ...options,
      ...(numberingSystem && numberingSystem !== 'native'
        ? { numberingSystem }
        : {}),
    }).format(value);
  } catch {
    return new Intl.NumberFormat('en').format(value);
  }
}
export function accordionDate(
  locale: string,
  value: Date | string | number,
  format: WarAccordionMetaFormat,
  numberingSystem: string,
  calendar: string,
): { text: string; datetime?: string } {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return { text: '' };
  const datetime = date.toISOString();
  try {
    if (format.dateStyle === 'relative')
      return {
        datetime,
        text: new Intl.RelativeTimeFormat(
          numberingSystem && numberingSystem !== 'native'
            ? new Intl.Locale(locale, { numberingSystem }).toString()
            : locale,
          { numeric: 'auto' },
        ).format(Math.round((date.getTime() - Date.now()) / 86400000), 'day'),
      };
    return {
      datetime,
      text: new Intl.DateTimeFormat(locale, {
        dateStyle: format.dateStyle ?? 'medium',
        ...format.date,
        ...(numberingSystem && numberingSystem !== 'native'
          ? { numberingSystem }
          : {}),
        ...(calendar ? { calendar } : {}),
      }).format(date),
    };
  } catch {
    devWarn(
      'war-accordion-list',
      'Unsupported date options; using the default calendar.',
    );
    return { datetime, text: new Intl.DateTimeFormat('en').format(date) };
  }
}
