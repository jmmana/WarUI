import { registerDataViewFeatures } from './features.js';
import type { WarDataViewA11y } from './a11ynames.js';

/** One catalog entry: key naming convention is namespace.element.state. */
export type WarDataViewMessages = Record<string, string>;

export interface I18nHost extends HTMLElement {
  locale?: string;
  /** Per-instance overrides; win over every pack. */
  messages?: WarDataViewMessages;
  a11y?: WarDataViewA11y;
  [key: string]: unknown;
}

/** The en-US pack: the complete documented key list. */
export const DEFAULT_PACK: Readonly<WarDataViewMessages> = {
  'announce.loading': 'Loading results…',
  'announce.loadError': 'Results could not be loaded',
  'announce.noResults': 'No results',
  'announce.noResultsFor': 'No results for "{query}"',
  'announce.selectionCleared': 'Selection cleared',
  'announce.sortCleared': 'Sorting cleared',
  'announce.sorted': 'Sorted by {field}, {direction}, {count} items',
  'sort.ascending': 'ascending',
  'sort.descending': 'descending',
  'results.count':
    '{count, plural, =0 {No results} one {# result} other {# results}}',
  'pager.next': 'Next page',
  'pager.previous': 'Previous page',
  'pager.first': 'First page',
  'pager.last': 'Last page',
  'pager.status': 'Page {page} of {pages}',
  'empty.title': 'No items',
  'help.title': 'Keyboard shortcuts',
  'help.close': 'Close',
  'action.hint': 'Press Enter to interact',
  'move.position': 'Moved to position {position} of {total}',
};

/** Legacy a11y.messages keys keep working: announce.* map to their short name. */
const LEGACY = (key: string): string => key.replace(/^(announce|sort)\./, '');

export const getMessageKeys = (): string[] => Object.keys(DEFAULT_PACK);

/** Resolves a raw template for a key: instance, then default pack. */
export function rawMessage(host: I18nHost, key: string): string | undefined {
  return (
    host.messages?.[key] ??
    host.a11y?.messages?.[LEGACY(key)] ??
    DEFAULT_PACK[key]
  );
}

/** Replaces {name} placeholders. */
export function interpolate(
  template: string,
  params: Record<string, unknown> = {},
): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in params ? String(params[name]) : whole,
  );
}

/** Looks up a message; with showMessageKeys the key itself is returned. */
export function getMessage(
  host: I18nHost,
  key: string,
  params?: Record<string, unknown>,
): string {
  if (host.a11y?.showMessageKeys) return key;
  const template = rawMessage(host, key);
  return template === undefined ? key : interpolate(template, params);
}

registerDataViewFeatures({
  getMessage: getMessage,
  getMessageKeys: getMessageKeys,
});
