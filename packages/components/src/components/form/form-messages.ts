/**
 * The message of a result, by precedence: the rule's own, `messages` of the
 * form (by path, then by rule key), `messageResolver`, then the built-in text.
 * Each one is remembered, so a new locale writes it again without a check.
 */
import { devWarn } from '../../base/dev-warn.js';
import type { FormText, WarFormMessages } from './form-field-rules.js';
import type {
  WarFormMessage,
  WarFormMessageResolver,
  WarFormResult,
} from './form-rule-types.js';

export interface MessageContext {
  text: FormText;
  locale?: string | undefined;
  messages: WarFormMessages;
  resolve?: WarFormMessageResolver | undefined;
}

export type Writer = (context: MessageContext) => string;

const writers = new WeakMap<WarFormResult, Writer>();

/** A number or a date as the language writes it. */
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

/** The message of a path in the `messages` of the form. */
function getMapMessage(
  messages: WarFormMessages,
  path: string,
  key: string,
): string | undefined {
  const own = Object.hasOwn(messages, path) ? messages[path] : undefined;
  const found = typeof own === 'string' ? own : own?.[key];
  if (found !== undefined) return found;
  const shared = Object.hasOwn(messages, key) ? messages[key] : undefined;
  return typeof shared === 'string' ? shared : undefined;
}

/** What writes the message of one result, in whatever language is asked. */
export function createWriter(
  path: string,
  key: string,
  params: Readonly<Record<string, unknown>>,
  own: WarFormMessage | undefined,
  builtIn?: string,
): Writer {
  return ({ text, locale, messages, resolve }) => {
    const found =
      own ??
      getMapMessage(messages, path, key) ??
      resolve?.(key, params, path) ??
      undefined;
    const shown = formatParams(params, locale);
    if (found !== undefined) {
      const raw = typeof found === 'function' ? found(params) : found;
      return raw.replace(/\{(\w+)\}/g, (slot, name: string) =>
        Object.hasOwn(shown, name) ? shown[name]! : slot,
      );
    }
    if (builtIn) return text(builtIn, shown);
    devWarn('war-form', `There is no message for "${key}" of "${path}".`);
    return key;
  };
}

/** Writes the message of a result and remembers how. */
export function createMessageResult(
  context: MessageContext,
  result: Omit<WarFormResult, 'message'>,
  write: Writer,
): WarFormResult {
  const made = { ...result, message: write(context) };
  writers.set(made, write);
  return made;
}

/** The same result in another language. */
export function updateMessage(
  result: WarFormResult,
  context: MessageContext,
): WarFormResult {
  const write = writers.get(result);
  return write ? createMessageResult(context, result, write) : result;
}
