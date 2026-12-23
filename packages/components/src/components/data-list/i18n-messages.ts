import { toText } from './text.js';

export type WarDataListCatalog = Record<string, string>;


export const defaultMessages: WarDataListCatalog = {
  'empty.noData': 'No items',
  'empty.noResults': 'No results for "{term}"',
  'empty.filtered':
    '{count, plural, one {# filter is hiding all items} other {# filters are hiding all items}}',
  'empty.error': 'Unable to load items',
  loading: 'Loading',
  loaded: 'Loaded',
  error: 'Unable to load items',
  retry: 'Retry',
  'selection.count':
    '{count, plural, =0 {No items selected} one {# item selected} other {# items selected}}',
  'selection.cleared': 'Selection cleared',
  'summary.range': '{from}-{to} of {total}',
  'summary.items': '{count, plural, one {# item} other {# items}}',
  'filter.results':
    '{count, plural, =0 {No results} one {# result} other {# results}}',
  'a11y.grabbed': 'Grabbed {label}, position {position} of {total}',
  'a11y.moved': 'Moved {label} to position {position} of {total}',
  'a11y.dropped': 'Dropped {label} at position {position}',
  'a11y.cancelled': 'Move cancelled',
  'pager.previous': 'Previous',
  'pager.next': 'Next',
};


/** Stable list of every key in the built-in catalog. */
export function getMessageKeys(
  catalog: WarDataListCatalog = defaultMessages,
): string[] {
  return Object.keys(catalog).sort();
}


export function localeChain(locale: string, fallback?: string): string[] {
  const chain: string[] = [];
  const parts = locale.split('-');
  for (let i = parts.length; i > 0; i--)
    chain.push(parts.slice(0, i).join('-'));
  if (fallback) chain.push(fallback);
  if (!chain.includes('en')) chain.push('en');
  return [...new Set(chain)];
}


export interface WarDataListResolved {
  text: string;
  locale: string | undefined;
  missing: boolean;
}


export class WarDataListMessages {
  private catalogs = new Map<string, WarDataListCatalog>([
    ['en', defaultMessages],
  ]);
  readonly missing = new Set<string>();
  register(locale: string, catalog: WarDataListCatalog): void {
    this.catalogs.set(locale, {
      ...(this.catalogs.get(locale) ?? {}),
      ...catalog,
    });
  }
  has(locale: string): boolean {
    return this.catalogs.has(locale);
  }
  resolve(
    key: string,
    locale: string,
    options: { fallbackLocale?: string; overrides?: WarDataListCatalog } = {},
  ): WarDataListResolved {
    const override = options.overrides?.[key];
    if (override !== undefined)
      return { text: override, locale: undefined, missing: false };
    for (const candidate of localeChain(locale, options.fallbackLocale)) {
      const text = this.catalogs.get(candidate)?.[key];
      if (text !== undefined)
        return {
          text,
          locale: candidate,
          missing: candidate !== locale && !locale.startsWith(candidate),
        };
    }
    this.missing.add(`${locale}:${key}`);
    return { text: key, locale: undefined, missing: true };
  }
}


// ----------------------------------------------------------------- formatting

function splitTop(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}') depth--;
    else if (text[i] === ',' && depth === 0 && out.length < 2) {
      out.push(text.slice(start, i).trim());
      start = i + 1;
    }
  }
  out.push(text.slice(start).trim());
  return out;
}


function parseBranches(body: string): Map<string, string> {
  const map = new Map<string, string>();
  let i = 0;
  while (i < body.length) {
    while (i < body.length && /\s/.test(body[i]!)) i++;
    let selector = '';
    while (i < body.length && body[i] !== '{' && !/\s/.test(body[i]!))
      selector += body[i++];
    while (i < body.length && /\s/.test(body[i]!)) i++;
    if (body[i] !== '{') break;
    let depth = 0;
    const start = ++i;
    depth = 1;
    while (i < body.length && depth > 0) {
      if (body[i] === '{') depth++;
      else if (body[i] === '}') depth--;
      i++;
    }
    map.set(selector, body.slice(start, i - 1));
  }
  return map;
}


/** Formats `{name}`, `{n, plural, one {#} other {#}}` and `{x, select, a {..} other {..}}`. */
export function formatMessage(
  template: string,
  params: Record<string, unknown> = {},
  locale = 'en',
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
    let depth = 1;
    let j = i + 1;
    while (j < template.length && depth > 0) {
      if (template[j] === '{') depth++;
      else if (template[j] === '}') depth--;
      j++;
    }
    const inner = template.slice(i + 1, j - 1);
    const [name = '', kind, rest] = splitTop(inner);
    if (kind === 'plural' || kind === 'select') {
      const branches = parseBranches(rest ?? '');
      const value = params[name];
      let chosen: string | undefined;
      if (kind === 'plural') {
        const count = Number(value);
        chosen =
          branches.get(`=${count}`) ??
          branches.get(new Intl.PluralRules(locale).select(count)) ??
          branches.get('other');
        out += formatMessage(
          (chosen ?? '').replace(
            /#/g,
            new Intl.NumberFormat(locale).format(count),
          ),
          params,
          locale,
        );
      } else {
        chosen = branches.get(toText(value)) ?? branches.get('other');
        out += formatMessage(chosen ?? '', params, locale);
      }
    } else out += name in params ? toText(params[name]) : `{${name}}`;
    i = j;
  }
  return out;
}
