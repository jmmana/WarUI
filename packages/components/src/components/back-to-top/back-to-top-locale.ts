import { resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import { type MessageValues } from '@warlockcode/warui-core';
import {
  abbreviateLabel,
  arrowMove,
  formatMeasure,
  formatWhen,
  labelDirection,
  pseudoText,
  scriptLineHeight,
  validLocale,
} from '../collapse/collapse-locale.js';

export { abbreviateLabel, arrowMove, formatMeasure, formatWhen, labelDirection, pseudoText, scriptLineHeight, validLocale };
export type { MessageValues };

export const BACK_TO_TOP_PSEUDO_LOCALES = ['off', 'expand', 'mirror', 'full'] as const;
export const BACK_TO_TOP_WRITING_MODES = [
  'horizontal-tb',
  'vertical-rl',
  'vertical-lr',
  'sideways-rl',
  'sideways-lr',
] as const;
export const BACK_TO_TOP_BIDI = ['auto', 'ltr', 'rtl'] as const;

export type WarBackToTopPseudoLocale = (typeof BACK_TO_TOP_PSEUDO_LOCALES)[number];
export type WarBackToTopWritingMode = (typeof BACK_TO_TOP_WRITING_MODES)[number];
export type WarBackToTopBidi = (typeof BACK_TO_TOP_BIDI)[number];

export interface WarBackToTopLocaleChangeDetail {
  locale: string;
  previous: string;
  direction: 'ltr' | 'rtl';
}

export function resolvedLocale(candidate: unknown, fallback: string): string {
  return validLocale(candidate) ?? fallback;
}

export function resolvedDirection(
  locale: string,
  direction?: string | null,
  inherited?: string | null,
): 'ltr' | 'rtl' {
  for (const value of [direction, inherited]) {
    const normalized = value?.trim().toLowerCase();
    if (normalized === 'ltr' || normalized === 'rtl') return normalized;
  }
  return resolveDirection(locale);
}

export function inheritedDirection(element: Element): 'ltr' | 'rtl' | undefined {
  let node: Element | null = element.parentElement ??
    (element.getRootNode() as ShadowRoot).host ?? null;
  while (node) {
    const direction = node.getAttribute('dir')?.trim().toLowerCase();
    if (direction === 'ltr' || direction === 'rtl') return direction;
    if (direction === 'auto') return undefined;
    node = node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
  }
  return undefined;
}

export function pluralCategory(value: number, locale: string): Intl.LDMLPluralRule {
  try {
    return new Intl.PluralRules(locale).select(Number.isFinite(value) ? value : 0);
  } catch {
    return 'other';
  }
}

export function formatTemplate(
  template: string,
  values: MessageValues,
  locale: string,
): string {
  return template.replace(/\{([\w.-]+)\}/g, (placeholder, key: string) => {
    const value = values[key];
    if (value === undefined || value === null) return placeholder;
    if (typeof value === 'number') {
      try {
        return new Intl.NumberFormat(locale).format(value);
      } catch {
        return String(value);
      }
    }
    return String(value);
  });
}
