/** The texts of one grid: its bundles, its fallbacks and its numbers. */
import { renderMessage } from '@warlockcode/warui-core/i18n/message-render';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import type { Message } from '@warlockcode/warui-core';
import { devWarn } from '../../base/dev-warn.js';
import { formatScalar } from './property-infer.js';
import {
  computeChain,
  getBundleMessage,
  hasBundle,
  parseLocale,
} from './locale-bundles.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export type TextValues = Readonly<Record<string, unknown>>;

/** What was loaded by `loadMessages`, by grid and locale. */
export const loaded = new WeakMap<
  WarPropertyGrid,
  Map<string, Readonly<Record<string, Message>>>
>();
const missed = new WeakMap<WarPropertyGrid, Set<string>>();
/** What each text came from, so that a kept message can be said again. */
const sources = new WeakMap<
  WarPropertyGrid,
  Map<string, readonly [string, TextValues]>
>();

/** `locale` of the grid when it is a tag, else the one of the page. */
export function resolveGridLocale(host: WarPropertyGrid, page: string): string {
  const asked = host.locale;
  if (asked && !parseLocale(asked))
    devWarn(host.localName, `"${asked}" is not a locale.`);
  return resolveLocale(asked && parseLocale(asked), page);
}

const getOwnMessage = (
  bundle: Readonly<Record<string, Message>> | undefined,
  key: string,
) => (bundle && Object.hasOwn(bundle, key) ? bundle[key] : undefined);

/** Says once per key and locale that another locale had to answer. */
function emitMissing(
  host: WarPropertyGrid,
  key: string,
  locale: string,
  resolvedLocale: string | undefined,
): void {
  const seen = missed.get(host) ?? new Set<string>();
  missed.set(host, seen);
  if (seen.has(`${locale} ${key}`)) return;
  seen.add(`${locale} ${key}`);
  queueMicrotask(() =>
    host.dispatchEvent(
      new CustomEvent('war-missing-message', {
        detail: { key, locale, resolvedLocale },
        bubbles: true,
        composed: true,
      }),
    ),
  );
}

/** A miss: nothing in the locale itself, and another language or bundle. */
function isMiss(locale: string, found: string | undefined): boolean {
  if (found === locale) return false;
  const language = locale.split('-')[0];
  return hasBundle(locale) || found?.split('-')[0] !== language;
}

/** The message of a key, through the instance and then the chain. */
export function getGridMessage(
  host: WarPropertyGrid,
  key: string,
  locale: string,
): Message | undefined {
  const own = getOwnMessage(host.messages, key);
  if (own !== undefined) return own;
  const chain = computeChain(locale, host.fallbackLocales);
  let found: Message | undefined;
  const from = chain.find((tag) => {
    found =
      getOwnMessage(loaded.get(host)?.get(tag), key) ??
      getBundleMessage(key, tag);
    return found !== undefined;
  });
  if (isMiss(chain[0]!, from)) emitMissing(host, key, chain[0]!, from);
  return found;
}

const getCategory = (host: WarPropertyGrid, locale: string, count: number) =>
  host.pluralRules?.(count, locale) ??
  new Intl.PluralRules(locale).select(count);

/** Plural and select choices, with `=0` before the categories. */
function computeVariant(
  host: WarPropertyGrid,
  message: Message,
  locale: string,
  values: TextValues,
): { readonly text: string; readonly count?: number } {
  let chosen = message;
  let count: number | undefined;
  while (typeof chosen !== 'string') {
    const { type, argument, variants } = chosen;
    const value = values[argument];
    if (type === 'plural') count = Number(value) || 0;
    const names =
      type === 'select'
        ? [String(value)]
        : [`=${count}`, getCategory(host, locale, count!)];
    const name = names.find((one) => Object.hasOwn(variants, one));
    chosen = name ? variants[name]! : variants.other;
  }
  return { text: chosen, ...(count !== undefined && { count }) };
}

/** Fills the slots: numbers as the locale writes them, `\{` stays a brace. */
export function formatText(
  host: WarPropertyGrid,
  message: Message,
  locale: string,
  values: TextValues,
): string {
  const { text, count } = computeVariant(host, message, locale, values);
  const plain = text.replaceAll('\\{', '\uE000').replaceAll('\\}', '\uE001');
  const slots: Record<string, string> = {};
  for (const [, name] of plain.matchAll(/\{([\w-]+)\}/g)) {
    const value = Object.hasOwn(values, name!) ? values[name!] : undefined;
    if (value === undefined)
      devWarn(host.localName, `Missing message parameter "${name}".`);
    slots[name!] =
      typeof value === 'number'
        ? new Intl.NumberFormat(locale).format(value)
        : formatScalar(value);
  }
  return renderMessage(plain, slots, locale, count)
    .replaceAll('\uE000', '{')
    .replaceAll('\uE001', '}');
}

/** The text of a key; by `missingMessageStrategy` when nobody has it. */
export function getText(
  host: WarPropertyGrid,
  key: string,
  locale: string,
  values: TextValues = {},
): string {
  if (host.showMessageKeys) return key;
  const message = getGridMessage(host, key, locale);
  if (message === undefined)
    return host.missingMessageStrategy === 'key' ? key : '';
  const text = formatText(host, message, locale, values);
  const known =
    sources.get(host) ?? new Map<string, readonly [string, TextValues]>();
  sources.set(host, known);
  if (known.size > 300) known.clear();
  known.set(text, [key, values]);
  return text;
}

/** A text made in another language, made again in this one. */
export function applyTranslation(
  host: WarPropertyGrid,
  text: string,
  locale: string,
): string {
  const source = sources.get(host)?.get(text);
  return source ? getText(host, source[0], locale, source[1]) : text;
}
