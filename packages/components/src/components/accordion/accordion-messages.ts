import { devWarn } from '../../base/dev-warn.js';

/** Built-in message keys. Templates use {title}, {index}, {count}, and {label}. */
export interface WarAccordionMessages {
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
  expandedMany: string;
  collapsedMany: string;
  region: string;
  toggle: string;
}
export type WarAccordionAriaMessages = Partial<
  Pick<WarAccordionMessages, 'region' | 'toggle'>
>;
export const accordionEnglish: WarAccordionMessages = {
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
export function accordionMessages(locale: string): WarAccordionMessages {
  const bundle =
    bundles.get(locale.toLowerCase()) ??
    bundles.get(locale.split('-')[0]!.toLowerCase());
  return { ...accordionEnglish, ...bundle };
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
