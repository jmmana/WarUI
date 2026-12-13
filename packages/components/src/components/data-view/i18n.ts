import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { directionOf } from './i18ndir.js';
import type { WarDataViewA11y } from './a11ynames.js';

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
};

/** Legacy a11y.messages keys keep working: announce.* map to their short name. */
const LEGACY = (key: string): string => key.replace(/^(announce|sort)\./, '');

/** Registered packs as [tag, pack] pairs. */
export const listPacks = (): [string, WarDataViewLocalePack][] => [...packs];

export const getMessageKeys = (): string[] => Object.keys(DEFAULT_PACK);

const packs = new Map<string, WarDataViewLocalePack>([
  ['en-US', { version: 1, messages: DEFAULT_PACK }],
]);
const resolved = new WeakMap<object, string>();
const loads = new WeakMap<object, number>();
const reported = new Set<string>();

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
function chainFor(host: I18nHost): WarDataViewMessages[] {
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

/** Switches locale, loading its pack when needed; stale loads are dropped. */
export async function setLocale(host: I18nHost, tag: string): Promise<string> {
  const id = (loads.get(host) ?? 0) + 1;
  loads.set(host, id);
  const fire = (detail: object): void => {
    host.dispatchEvent(
      new CustomEvent('war-locale-pack-load', {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  };
  const loader = host.a11y?.localeLoader;
  const fallback = host.a11y?.fallbackLocale;
  if (loader && negotiateLocale(tag, fallback) !== tag) {
    try {
      const pack = await loader(tag);
      if (loads.get(host) !== id) return getResolvedLocale(host);
      registerLocalePack(tag, pack);
    } catch (error) {
      if (loads.get(host) === id)
        fire({
          requested: tag,
          resolved: getResolvedLocale(host),
          status: 'error',
          error,
        });
      return getResolvedLocale(host);
    }
  }
  const next = negotiateLocale(tag, fallback);
  const previous = host.locale;
  const previousDir = dataViewFeatures.resolveDir?.(host as never);
  resolved.set(host, next);
  host.locale = tag;
  host.lang = next;
  fire({ requested: tag, resolved: next, status: 'loaded' });
  const dir =
    host.getAttribute('dir') === 'auto'
      ? directionOf(tag)
      : dataViewFeatures.resolveDir?.(host as never);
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
  return next;
}

/** First strong isolate / pop directional isolate wrap placeholder values in plain text. */
export const isolateText = (text: string, on = true): string =>
  on && /\p{L}/u.test(text) ? `\u2068${text}\u2069` : text;

/** Removes bidi embedding, override and isolate controls so data cannot leak direction. */
export const stripBidiControls = (text: string): string =>
  text.replace(/[\u202A-\u202E\u2066-\u2069\u200E\u200F\u061C]/g, '');

/** Index of the brace closing the one opened at `open`. */
function closing(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}' && --depth === 0) return i;
  }
  return -1;
}

/**
 * Formats a message: {name} placeholders and
 * {n, plural, =0 {..} one {..} other {..}} / selectordinal, where # is the
 * count formatted for the locale. 'other' is mandatory; =N wins over categories.
 */
export function formatMessage(
  template: string,
  params: Record<string, unknown> = {},
  locale?: string,
  type: 'cardinal' | 'ordinal' = 'cardinal',
  isolate = false,
): string {
  let out = '';
  let i = 0;
  while (i < template.length) {
    const ch = template[i]!;
    if (ch !== '{') {
      out += ch;
      i++;
      continue;
    }
    const end = closing(template, i);
    if (end < 0) return out + template.slice(i);
    const body = template.slice(i + 1, end);
    const head = /^\s*(\w+)\s*(?:,\s*(plural|selectordinal)\s*,\s*)?/.exec(
      body,
    );
    if (!head) {
      out += template.slice(i, end + 1);
    } else if (!head[2]) {
      out +=
        head[1]! in params
          ? isolateText(String(params[head[1]!]), isolate)
          : template.slice(i, end + 1);
    } else {
      const count = Number(params[head[1]!]);
      const forms = new Map<string, string>();
      const rest = body.slice(head[0].length);
      const re = /\s*(=\d+|\w+)\s*\{/gy;
      let at = 0;
      for (;;) {
        re.lastIndex = at;
        const m = re.exec(rest);
        if (!m) break;
        const open = m.index + m[0].length - 1;
        const close = closing(rest, open);
        if (close < 0) break;
        forms.set(m[1]!, rest.slice(open + 1, close));
        at = close + 1;
      }
      const kind = head[2] === 'selectordinal' ? 'ordinal' : type;
      const category = new Intl.PluralRules(locale, { type: kind }).select(
        count,
      );
      const chosen =
        forms.get(`=${count}`) ??
        forms.get(category) ??
        forms.get('other') ??
        '';
      const number = new Intl.NumberFormat(locale).format(count);
      out += formatMessage(
        chosen.replace(/#/g, number),
        params,
        locale,
        type,
        isolate,
      );
    }
    i = end + 1;
  }
  return out;
}

/** Replaces {name} placeholders and plural blocks. */
export const interpolate = formatMessage;

/** Looks up a message; with showMessageKeys the key itself is returned. */
export function getMessage(
  host: I18nHost,
  key: string,
  params?: Record<string, unknown>,
): string {
  if (host.a11y?.showMessageKeys) return key;
  const tag = getResolvedLocale(host);
  const own = packs.get(tag)?.messages;
  if (
    tag !== 'en-US' &&
    !(host.messages && key in host.messages) &&
    !(own && key in own) &&
    key in DEFAULT_PACK
  ) {
    const id = `${tag}|${key}`;
    const served = chainFor(host).find((m) => key in m) ? 'fallback' : 'en-US';
    if (!reported.has(id)) {
      reported.add(id);
      host.dispatchEvent(
        new CustomEvent('war-missing-message', {
          detail: { key, requested: host.locale ?? tag, locale: tag, served },
          bubbles: true,
          composed: true,
        }),
      );
    }
    const strategy = host.a11y?.missingMessageStrategy ?? 'fallback';
    if (strategy === 'key') return key;
    if (strategy === 'empty-with-warning') {
      console.warn(`WarDataView: missing message "${key}" for ${tag}.`);
      return '';
    }
  }
  const template = rawMessage(host, key);
  const pseudo = host.a11y?.pseudoLocale;
  if (
    pseudo &&
    pseudo !== 'off' &&
    dataViewFeatures.applyPseudo &&
    template !== undefined
  ) {
    const wrapped = Object.fromEntries(
      Object.entries(params ?? {}).map(([name, value]) => [
        name,
        typeof value === 'string' ? `\uE000${value}\uE001` : value,
      ]),
    );
    return dataViewFeatures.applyPseudo(
      host as never,
      formatMessage(
        template,
        wrapped,
        getResolvedLocale(host),
        host.a11y?.pluralRulesType,
        false,
      ),
    );
  }
  return template === undefined
    ? key
    : formatMessage(
        template,
        params,
        getResolvedLocale(host),
        host.a11y?.pluralRulesType,
        host.a11y?.bidiIsolation !== false,
      );
}

registerDataViewFeatures({
  getMessage: getMessage,
  getMessageKeys: getMessageKeys,
  setLocale: setLocale,
  getResolvedLocale: getResolvedLocale,
  formatMessage: formatMessage,
});
