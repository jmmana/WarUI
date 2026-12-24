/**
 * The message of a result, by precedence: the rule's own, `messages` of the
 * form (by path, then by rule key), `messageResolver`, then the built-in text.
 * Each one is remembered, so a new locale writes it again without a check.
 */
import { formatParams, isMessage, renderTemplate } from './form-template.js';
import type { WarForm } from './war-form.js';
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
  /** Asked for a text nobody has. */
  missing?: WarForm['onMissingMessage'];
  /** What a template may name besides the rule: label, value, length. */
  getSlots?: ((path: string) => Record<string, unknown>) | undefined;
}

export type Writer = (context: MessageContext) => string;

const writers = new WeakMap<WarFormResult, Writer>();

function getMapMessage(
  messages: WarFormMessages,
  path: string,
  key: string,
): WarFormMessage | undefined {
  const own = Object.hasOwn(messages, path) ? messages[path] : undefined;
  const found = isMessage(own)
    ? own
    : (own as Record<string, WarFormMessage> | undefined)?.[key];
  if (found !== undefined) return found;
  const shared = Object.hasOwn(messages, key) ? messages[key] : undefined;
  return isMessage(shared) ? shared : undefined;
}

/** How the message of a rule is written, now and in another language. */
export function createWriter(
  path: string,
  key: string,
  params: Readonly<Record<string, unknown>>,
  own: WarFormMessage | undefined,
  builtIn?: string,
): Writer {
  let slots: Record<string, unknown> | undefined;
  return (context) => {
    const { text, locale, messages, resolve } = context;
    // What the field held when it was checked, also in a later language.
    slots ??= { ...context.getSlots?.(path), ...params };
    const found =
      own ??
      getMapMessage(messages, path, key) ??
      resolve?.(key, params, path) ??
      undefined;
    if (found !== undefined) {
      const written = renderTemplate(found, slots, { path, locale });
      if (written !== undefined) return written;
    }
    if (builtIn) return text(builtIn, formatParams(params, locale));
    const given = context.missing?.(key, locale ?? '', path);
    if (given !== undefined) return given;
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
