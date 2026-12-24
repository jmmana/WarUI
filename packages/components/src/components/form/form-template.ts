/** Fills a message of the page: names, plurals, braces (FORM-A05-F05, F07). */
import { renderMessage } from '@warlockcode/warui-core/i18n/message-render';
import { devWarn } from '../../base/dev-warn.js';
import type { WarFormMessage } from './form-rule-types.js';

function formatParam(value: unknown, locale: string | undefined): string {
  try {
    if (typeof value === 'number')
      return new Intl.NumberFormat(locale || undefined).format(value);
    if (value instanceof Date)
      return new Intl.DateTimeFormat(locale || undefined).format(value);
  } catch {
    // A language tag the browser does not know.
  }
  return String(value);
}

/** The parameters as text, ready to be put into a message. */
export const formatParams = (
  params: Readonly<Record<string, unknown>>,
  locale: string | undefined,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(params)
      .filter(([, value]) => value !== undefined)
      .map(([name, value]) => [name, formatParam(value, locale)]),
  );

/** Templates already warned about. */
const warned = new Set<string>();

const OPEN = '\uE000';
const CLOSE = '\uE001';

function renderText(
  template: string,
  values: Record<string, string>,
  locale: string,
): string {
  const held = template.replaceAll('{{', OPEN).replaceAll('}}', CLOSE);
  for (const [, name] of held.matchAll(/\{(\w+)\}/g))
    if (!Object.hasOwn(values, name!) && !warned.has(template)) {
      warned.add(template);
      devWarn('war-form', `"{${name}}" of "${template}" has no value.`);
    }
  // One pass: a value that looks like a name stays as it is.
  return renderMessage(held, values, locale)
    .replaceAll(OPEN, '{')
    .replaceAll(CLOSE, '}');
}

/**
 * A template is text, a function of the slots, or a plural or select of the
 * catalog. Undefined when it gave no text.
 */
export function renderTemplate(
  template: unknown,
  slots: Readonly<Record<string, unknown>>,
  { path, locale = '' }: { path: string; locale?: string | undefined },
): string | undefined {
  const language = locale || 'en';
  const shown = formatParams(slots, locale);
  let made = template;
  if (typeof made === 'function') {
    try {
      made = (made as (...args: unknown[]) => unknown)(slots, {
        path,
        locale: language,
      });
    } catch (error) {
      devWarn('war-form', `a message function threw: ${String(error)}`);
      return undefined;
    }
  }
  if (typeof made === 'string') return renderText(made, shown, language);
  const plural = made as { argument?: string; variants?: object } | null;
  if (typeof plural?.argument === 'string' && plural.variants) {
    // The count stays a number: the plural rules read it.
    const values = { ...shown, [plural.argument]: slots[plural.argument] };
    return renderMessage(made as never, values as never, language);
  }
  devWarn('war-form', `the message of "${path}" is not text.`);
  return undefined;
}

const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

/**
 * Typed text and labels wrapped so that they keep their own direction, where
 * directions can mix: right-to-left words, or a right-to-left language.
 */
export function getIsolated(
  slots: Record<string, unknown>,
  isRtl: boolean,
): Record<string, unknown> {
  const made = { ...slots };
  for (const name of ['value', 'label']) {
    const text = made[name];
    if (typeof text !== 'string' || !text) continue;
    if (isRtl || RTL.test(text)) made[name] = `\u2068${text}\u2069`;
  }
  return made;
}

/** A text, a function or a plural; not the texts of a path by rule. */
export const isMessage = (value: unknown): value is WarFormMessage =>
  typeof value === 'string' ||
  typeof value === 'function' ||
  (!!value && typeof (value as { argument?: unknown }).argument === 'string');
