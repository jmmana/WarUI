/** Bundles registered by locale, and the order in which locales are asked. */
import { validateMessage } from '@warlockcode/warui-core/i18n/message-validate';
import { registeredMessage } from '@warlockcode/warui-core/i18n/registry';
import type { Message } from '@warlockcode/warui-core';
import { devWarn } from '../../base/dev-warn.js';

export type WarPropertyMessages = Readonly<Record<string, Message>>;

const bundles = new Map<string, WarPropertyMessages>();
const listeners = new Set<(locale: string) => void>();

/** The canonical form of a tag, or `undefined` when it is not one. */
export function parseLocale(tag: string): string | undefined {
  try {
    return Intl.getCanonicalLocales(tag)[0];
  } catch {
    return undefined;
  }
}

/** Every built-in text key of the grid. */
export function getMessageKeys(): string[] {
  return [...builtInKeys];
}

const builtInKeys = new Set<string>();

/** Keeps the keys of a built-in bundle. */
export function setBuiltInKeys(...bundle: readonly object[]): void {
  for (const one of bundle)
    for (const key of Object.keys(one)) builtInKeys.add(key);
}

const isKnown = (key: string): boolean =>
  !builtInKeys.size || builtInKeys.has(key) || !key.startsWith('propertyGrid');

/**
 * The bundle without unknown keys. Throws when it is not an object of valid
 * messages, so nothing changes.
 */
export function parseBundle(bundle: unknown): WarPropertyMessages {
  if (typeof bundle !== 'object' || !bundle || Array.isArray(bundle))
    throw new TypeError('A message bundle must be an object of messages.');
  const out: Record<string, Message> = {};
  for (const [key, message] of Object.entries(
    bundle as Record<string, unknown>,
  )) {
    const plain =
      typeof message === 'string' ? message.replace(/\\[{}]/g, '') : message;
    const [issue] = validateMessage(plain);
    if (issue) throw new TypeError(`Message "${key}": ${issue}.`);
    if (isKnown(key)) out[key] = message as Message;
    else devWarn('war-property-grid', `Unknown message key "${key}".`);
  }
  return out;
}

/** Adds or merges the texts of a locale for every grid. */
export function applyLocaleMessages(locale: string, bundle: unknown): void {
  const tag = parseLocale(locale);
  if (!tag) throw new RangeError(`"${locale}" is not a locale.`);
  bundles.set(tag, { ...bundles.get(tag), ...parseBundle(bundle) });
  listeners.forEach((listener) => listener(tag));
}

/** Takes away what `applyLocaleMessages` added for a locale. */
export function closeLocaleMessages(locale: string): void {
  const tag = parseLocale(locale);
  if (!tag || !bundles.delete(tag)) return;
  listeners.forEach((listener) => listener(tag));
}

/** Tells when a bundle is added or removed; returns how to stop. */
export function handleBundleNews(
  listener: (locale: string) => void,
): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** True when a bundle was registered for the locale. */
export const hasBundle = (locale: string): boolean => bundles.has(locale);

const getScript = (tag: string) => new Intl.Locale(tag).maximize().script;

/**
 * `fr-CA`, `fr`, `en`: subtags removed one at a time. A shorter tag written in
 * another script (`zh` for `zh-Hant`) is left out.
 */
export function computeChain(
  locale: string,
  fallbacks?: readonly string[],
): string[] {
  const tag = parseLocale(locale) ?? 'en';
  const chain = [tag];
  if (fallbacks)
    chain.push(...fallbacks.flatMap((one) => parseLocale(one) ?? []));
  else {
    const parts = new Intl.Locale(tag).baseName.split('-');
    for (let length = parts.length; length > 0; length--) {
      const shorter = parts.slice(0, length).join('-');
      if (getScript(shorter) === getScript(tag)) chain.push(shorter);
    }
    chain.push('en');
  }
  return [...new Set(chain)];
}

/** The message of a key in one locale: registered, else built in. */
export function getBundleMessage(
  key: string,
  locale: string,
): Message | undefined {
  const own = bundles.get(locale);
  if (own && Object.hasOwn(own, key)) return own[key];
  // Built-in texts are by language, so they answer for the bare tag only.
  return locale.includes('-') ? undefined : registeredMessage(key, locale);
}
