import type {} from '@warlockcode/warui-core/i18n/messages/accordion';
import { registeredMessage } from '@warlockcode/warui-core/i18n/registry';
import { devWarn } from '../../base/dev-warn.js';

/** Built-in message keys. Templates use {title}, {index}, {count}, and {label}. */
export type WarAccordionPluralForms = Partial<
  Record<Intl.LDMLPluralRule, string>
> & { other: string };
export type WarAccordionMissingMessageHandler = (
  key: string,
  locale: string,
) => void;
export type WarAccordionFallbackLocales = readonly string[];
export interface WarAccordionMessageResolution {
  text: string;
  locale: string;
}
export interface WarAccordionMessages {
  itemCount?: WarAccordionPluralForms | string;
  invalidDate?: string;
  expand: string;
  collapse: string;
  loading: string;
  empty: string;
  error: string;
  retry: string;
  search: string;
  noResults: string;
  previous: string;
  next: string;
  clear: string;
  sections: string;
  summary: string;
  expanded: string;
  collapsed: string;
  expandedMany: string | WarAccordionPluralForms;
  collapsedMany: string | WarAccordionPluralForms;
  region: string;
  toggle: string;
  selectItem: string;
  reorderItem: string;
  selectSection: string;
  contents: string;
  bulkActions: string;
  other: string;
  grabbed: string;
  movedTo: string;
  dropped: string;
  cancelled: string;
  bulkSelected: string;
  bulkHidden: string;
}
export type WarAccordionMessageLocales = Partial<
  Record<keyof WarAccordionMessages, string>
>;
export type WarAccordionAriaMessages = Partial<
  Pick<WarAccordionMessages, 'region' | 'toggle'>
>;
export const accordionEnglish: WarAccordionMessages = {
  itemCount: { one: '{count} item', other: '{count} items' },
  invalidDate: 'Date unavailable',
  expand: 'Expand all',
  collapse: 'Collapse all',
  loading: 'Loading',
  empty: 'No items',
  error: 'Could not load this section.',
  retry: 'Retry',
  search: 'Search',
  noResults: 'No results',
  previous: 'Previous match',
  next: 'Next match',
  clear: 'Clear search',
  sections: 'sections',
  summary: '{visible} of {total} items · {matches} matches',
  expanded: '{label} expanded',
  collapsed: '{label} collapsed',
  expandedMany: '{count} sections expanded',
  collapsedMany: '{count} sections collapsed',
  region: '{title} section',
  toggle: '{title}',
  selectItem: 'Select {title}',
  reorderItem: 'Reorder {title}',
  selectSection: 'Select all in {title}',
  contents: 'Contents',
  bulkActions: 'Bulk actions',
  other: 'Other',
  grabbed: '{title}, grabbed, position {position} of {total}',
  movedTo: '{title}, position {position} of {total}',
  dropped: '{title} dropped, position {position} of {total}',
  cancelled: 'Move cancelled. {title}, position {position} of {total}',
  bulkSelected: '{count} selected',
  bulkHidden: '{count} selected ({hidden} hidden by filter)',
};
const bundles = new Map<string, Partial<WarAccordionMessages>>([
  ['en', accordionEnglish],
]);
const subscribers = new Set<() => void>();
export function registerLocale(
  locale: string,
  messages: Partial<WarAccordionMessages>,
): void {
  bundles.set(locale.toLowerCase(), { ...messages });
  subscribers.forEach((notify) => notify());
}
export function subscribeAccordionLocale(notify: () => void): () => void {
  subscribers.add(notify);
  return () => {
    subscribers.delete(notify);
  };
}
/** Reads a text registered by `locales/<lang>`, plural forms included. */
function getRegisteredText(
  key: string,
  locale: string,
): string | WarAccordionPluralForms | undefined {
  const message = registeredMessage(`accordion_${key}`, locale);
  return typeof message === 'object'
    ? (message.variants as WarAccordionPluralForms)
    : message;
}
/** Finds the message of one key along the locale fallback chain. */
export function getAccordionMessage(
  locale: string,
  key: string,
  fallbacks: readonly string[] = [],
  overrides: Partial<WarAccordionMessages> = {},
  missing?: WarAccordionMissingMessageHandler,
): { value: string | WarAccordionPluralForms; locale: string } {
  const own = overrides[key as keyof WarAccordionMessages];
  if (own !== undefined) return { value: own, locale };
  const chain: string[] = [];
  for (const candidate of [locale, ...fallbacks, 'en']) {
    const parts = candidate.toLowerCase().split('-');
    while (parts.length) {
      const tag = parts.join('-');
      if (!chain.includes(tag)) chain.push(tag);
      parts.pop();
    }
  }
  for (const tag of chain) {
    const value =
      bundles.get(tag)?.[key as keyof WarAccordionMessages] ??
      getRegisteredText(key, tag);
    if (value !== undefined) return { value, locale: tag };
    missing?.(key, tag);
  }
  return { value: `[${key}]`, locale };
}
/** Resolves every accordion text for a locale. */
export function getAccordionMessages(
  locale: string,
  fallbacks: readonly string[] = [],
  overrides: Partial<WarAccordionMessages> = {},
  missing?: WarAccordionMissingMessageHandler,
): WarAccordionMessages {
  return Object.fromEntries(
    Object.keys(accordionEnglish).map((key) => [
      key,
      getAccordionMessage(locale, key, fallbacks, overrides, missing).value,
    ]),
  ) as unknown as WarAccordionMessages;
}
export function accordionTemplate(
  template: string,
  values: Readonly<Record<string, string | number>>,
): string {
  return template.replace(/\{([^{}]+)\}/g, (match: string, key: string) => {
    if (Object.hasOwn(values, key)) return String(values[key]);
    devWarn('war-accordion-list', `Unknown message placeholder: ${key}`);
    return match;
  });
}

export {
  getAccordionMessage as accordionMessage,
  getAccordionMessages as accordionMessages,
};
