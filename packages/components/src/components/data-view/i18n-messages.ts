import type { WarDataViewA11y } from './a11ynames.js';
import { dataViewFeatures } from './features.js';
import { directionOf } from './i18ndir.js';
import type { WarDataViewEventDetails } from './types-events.js';

/** One catalog entry: key naming convention is namespace.element.state. */
export type WarDataViewMessages = Record<string, string>;


export interface WarDataViewLocalePack {
  /** Pack format version. */
  version?: number;
  messages: WarDataViewMessages;
}


export interface I18nHost extends HTMLElement {
  locale?: string;
  /** Per-instance overrides; win over every pack. */
  messages?: WarDataViewMessages;
  a11y?: WarDataViewA11y;
  formatting?: { localeChangeRefetch?: 'never' | 'auto' | 'always' };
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
  'pager.previousText': 'Previous',
  'pager.nextText': 'Next',
  'pager.firstText': 'First',
  'pager.lastText': 'Last',
  'pager.goTo': 'Go to page',
  'pager.page': 'Page {page}',
  'pager.rowsPerPage': 'Rows per page',
  'pager.all': 'All',
  'pager.showing': 'Showing {from}–{to} of {total}',
  'empty.title': 'No items',
  'group.loading': 'Loading',
  'group.loadError': 'Could not load.',
  'group.retry': 'Retry',
  'group.loadMore': 'Load {count} more of {remaining}',
  'group.by': 'Group by',
  'group.addField': 'Add group field',
  'group.addOption': 'Add field',
  'group.custom': 'Custom',
  'group.moveEarlier': 'Move {label} earlier',
  'group.moveLater': 'Move {label} later',
  'group.remove': 'Remove {label}',
  'group.index': 'Index',
  'group.expand': 'Expand',
  'group.collapse': 'Collapse',
  'group.showDetails': 'Show details',
  'group.hideDetails': 'Hide details',
  'group.select': 'Select {label}',
  'group.exporting': 'Exporting: {count} of {total} rows',
  'group.exportReady': 'Export ready: {count} rows',
  'help.title': 'Keyboard shortcuts',
  'help.close': 'Close',
  'action.hint': 'Press Enter to interact',
  'format.empty': '—',
  'format.invalidNumber': 'Invalid number',
  'format.invalidDate': 'Invalid date',
  'format.parseNumber': '"{input}" is not a valid number',
  'format.parseDate': '"{input}" is not a valid date',
  'format.parseRange': 'The range is not valid',
  'format.invalidCurrency': '{amount} (no currency)',
  'move.position': 'Moved to position {position} of {total}',
  'views.title': 'Views',
  'views.list': 'Saved views',
  'views.name': 'View name',
  'views.saveAs': 'Save current as',
  'views.saveChanges': 'Save changes',
  'views.revert': 'Revert',
  'views.modified': '(modified)',
  'views.defaultName': '{name} (default)',
  'views.rename': 'Rename to the typed name',
  'views.setDefault': 'Set or unset as default',
  'views.delete': 'Delete',
  'views.confirmDelete': 'Delete the view "{name}"?',
  'views.nameEmpty': 'Type a name first',
  'views.nameTaken': 'Another view already has that name',
};


/** Legacy a11y.messages keys keep working: announce.* map to their short name. */
const LEGACY = (key: string): string => key.replace(/^(announce|sort)\./, '');


/** Registered packs as [tag, pack] pairs. */
export const listPacks = (): [string, WarDataViewLocalePack][] => [...packs];


export const getMessageKeys = (): string[] => Object.keys(DEFAULT_PACK);


export const packs = new Map<string, WarDataViewLocalePack>([
  ['en-US', { version: 1, messages: DEFAULT_PACK }],
]);

const resolved = new WeakMap<object, string>();

const loads = new WeakMap<object, number>();

export const reported = new Set<string>();


export function registerLocalePack(
  tag: string,
  pack: WarDataViewLocalePack | WarDataViewMessages,
): void {
  if (Intl.getCanonicalLocales(tag).length === 0)
    throw new Error(`Invalid locale tag ${tag}`);
  const value =
    'messages' in pack && typeof pack.messages === 'object'
      ? (pack as WarDataViewLocalePack)
      : { messages: pack as WarDataViewMessages };
  for (const key of Object.keys(value.messages))
    if (!(key in DEFAULT_PACK))
      console.warn(
        `WarDataView: locale pack "${tag}" has unknown key "${key}".`,
      );
  packs.set(Intl.getCanonicalLocales(tag)[0]!, value);
}


export function unregisterLocalePack(tag: string): boolean {
  return tag === 'en-US' ? false : packs.delete(tag);
}


/** Negotiates a tag: exact, language-script, language, fallback, en-US. */
export function negotiateLocale(
  requested: string | undefined,
  fallback?: string,
): string {
  const chain: string[] = [];
  if (requested) {
    try {
      const locale = new Intl.Locale(requested);
      const base = [locale.language, locale.script, locale.region]
        .filter(Boolean)
        .join('-');
      chain.push(requested, base);
      if (locale.script) chain.push(`${locale.language}-${locale.script}`);
      chain.push(locale.language);
    } catch {
      /* invalid tag falls through to the fallback */
    }
  }
  if (fallback) chain.push(fallback);
  chain.push('en-US');
  return chain.find((tag) => packs.has(tag)) ?? 'en-US';
}


/** Fallback chain used to fill missing keys: resolved, its language, fallback. */
export function chainFor(host: I18nHost): WarDataViewMessages[] {
  const tag =
    resolved.get(host) ??
    negotiateLocale(host.locale, host.a11y?.fallbackLocale);
  const out = [packs.get(tag)?.messages];
  const language = tag.split('-')[0]!;
  out.push(packs.get(language)?.messages);
  out.push(packs.get(host.a11y?.fallbackLocale ?? '')?.messages);
  return out.filter((m): m is WarDataViewMessages => !!m);
}


export const getResolvedLocale = (host: I18nHost): string =>
  resolved.get(host) ?? negotiateLocale(host.locale, host.a11y?.fallbackLocale);


/** Resolves a raw template for a key: instance, resolved pack, fallbacks, default. */
export function rawMessage(host: I18nHost, key: string): string | undefined {
  const fromPack = chainFor(host).find((m) => key in m)?.[key];
  return (
    host.messages?.[key] ??
    host.a11y?.messages?.[LEGACY(key)] ??
    fromPack ??
    DEFAULT_PACK[key]
  );
}


/** Fires war-locale-pack-load with the given detail. */
function fireLocalePack(
  host: I18nHost,
  detail: WarDataViewEventDetails['locale-pack-load'],
): void {
  host.dispatchEvent(
    new CustomEvent('war-locale-pack-load', {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
}

/** Applies a negotiated locale, fires the change events and refetches if configured. */
function commitLocale(host: I18nHost, tag: string, next: string): void {
  const previous = host.locale;
  const previousDir = dataViewFeatures.resolveDir?.(host);
  resolved.set(host, next);
  host.locale = tag;
  host.lang = next;
  fireLocalePack(host, { requested: tag, resolved: next, status: 'loaded' });
  const dir =
    host.getAttribute('dir') === 'auto'
      ? directionOf(tag)
      : dataViewFeatures.resolveDir?.(host);
  host.dispatchEvent(
    new CustomEvent('war-locale-change', {
      detail: { previous, locale: tag, resolved: next, previousDir, dir },
      bubbles: true,
      composed: true,
    }),
  );
  const mode = host.formatting?.localeChangeRefetch ?? 'auto';
  const server = (host as unknown as { mode?: string }).mode === 'server';
  if (mode === 'always' || (mode === 'auto' && server))
    void (host as unknown as { refresh?: () => Promise<void> }).refresh?.();
}

/** Switches locale, loading its pack when needed; stale loads are dropped. */
export async function setLocale(host: I18nHost, tag: string): Promise<string> {
  const id = (loads.get(host) ?? 0) + 1;
  loads.set(host, id);
  const loader = host.a11y?.localeLoader;
  const fallback = host.a11y?.fallbackLocale;
  if (loader && negotiateLocale(tag, fallback) !== tag) {
    try {
      const pack = await loader(tag);
      if (loads.get(host) !== id) return getResolvedLocale(host);
      registerLocalePack(tag, pack);
    } catch (error) {
      if (loads.get(host) === id)
        fireLocalePack(host, {
          requested: tag,
          resolved: getResolvedLocale(host),
          status: 'error',
          error,
        });
      return getResolvedLocale(host);
    }
  }
  const next = negotiateLocale(tag, fallback);
  commitLocale(host, tag, next);
  return next;
}
