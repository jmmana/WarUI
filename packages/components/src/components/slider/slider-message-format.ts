import { type Message, validateMessage, type MessageValues, formatMessage } from '@warlockcode/warui-core/i18n/catalog';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import type { WarSliderMessage, WarSliderPluralRules } from './slider-i18n-types.js';

/** Reads the content up to the closing brace; null when the braces do not balance. */
function readBraceBlock(
  body: string,
  start: number,
): { content: string; next: number } | null {
  let i = start;
  let depth = 1;
  while (i < body.length && depth > 0) {
    if (body[i] === '{') depth += 1;
    else if (body[i] === '}') depth -= 1;
    i += 1;
  }
  if (depth !== 0) return null;
  return { content: body.slice(start, i - 1), next: i };
}

/** Parses a single-level ICU `{arg, plural|select, ...}` string into a WarUI `Message`. */
export function parseIcuMessage(template: string): WarSliderMessage | null {
  const trimmed = template.trim();
  if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) {
    return null;
  }
  const inner = trimmed.slice(1, -1);
  const firstComma = inner.indexOf(',');
  if (firstComma === -1) return null;
  const secondComma = inner.indexOf(',', firstComma + 1);
  if (secondComma === -1) return null;

  const argument = inner.slice(0, firstComma).trim();
  const kind = inner.slice(firstComma + 1, secondComma).trim();
  if (!argument || (kind !== 'plural' && kind !== 'select')) {
    return null;
  }

  const body = inner.slice(secondComma + 1);
  const variants: Record<string, Message> = {};
  let i = 0;
  while (i < body.length) {
    while (i < body.length && /\s/.test(body[i]!)) i += 1;
    if (i >= body.length) break;
    const keyStart = i;
    while (i < body.length && !/\s|\{/.test(body[i]!)) i += 1;
    const key = body.slice(keyStart, i).trim();
    while (i < body.length && /\s/.test(body[i]!)) i += 1;
    if (!key || body[i] !== '{') {
      return null;
    }
    const block = readBraceBlock(body, i + 1);
    if (!block) return null;
    i = block.next;
    const rawVal = block.content;
    const nested = parseIcuMessage(rawVal);
    variants[key] = nested ?? rawVal;
  }

  if (!Object.hasOwn(variants, 'other')) {
    return null;
  }
  return {
    type: kind,
    argument,
    variants: variants as Record<string, Message> & { other: Message },
  };
}


/** Validates a message template (WarUI `Message` object or ICU plural/select string). */
export function validateSliderMessage(message: unknown): string[] {
  if (typeof message === 'string') {
    const basic = validateMessage(message);
    if (basic.length > 0) return basic;
    if (/^\s*\{[^,]+,\s*(plural|select)\s*,/i.test(message)) {
      const parsed = parseIcuMessage(message);
      if (!parsed) return ['Invalid ICU plural/select message'];
      return validateMessage(parsed);
    }
    return [];
  }
  return validateMessage(message);
}


/** Returns the LDML plural category (`zero`, `one`, `two`, `few`, `many`, `other`) for a count. */
export function getSliderPluralCategory(
  count: number,
  locale = 'en',
  options?: Intl.PluralRulesOptions | ((value: number, loc: string) => string) | null,
): string {
  const resolved = resolveLocale(locale);
  if (typeof options === 'function') {
    try {
      return options(count, resolved) || 'other';
    } catch {
      return 'other';
    }
  }
  try {
    return new Intl.PluralRules(resolved, options ?? undefined).select(count);
  } catch {
    return count === 1 ? 'one' : 'other';
  }
}


/** Creates a number formatter that falls back to plain text when Intl fails. */
function createCountFormatter(
  locale: string,
  numberingSystem?: string,
): (n: number) => string {
  const numOpts: Intl.NumberFormatOptions = numberingSystem
    ? { numberingSystem }
    : {};
  return (n: number): string => {
    try {
      return formatNumber(n, locale, numOpts);
    } catch {
      return String(n);
    }
  };
}

/** Replaces `{name}` and `#` tokens of a plain message with their values. */
function fillMessageTokens(
  message: string,
  values: MessageValues,
  numberingSystem: string | undefined,
  formatCount: (n: number) => string,
): string {
  return message.replace(/\{([\w-]+)\}|#/g, (match, key?: string) => {
    if (key) {
      const val = Object.hasOwn(values, key) ? values[key] : undefined;
      if (val === undefined) return match;
      if (typeof val === 'number' && numberingSystem) {
        return formatCount(val);
      }
      return String(val);
    }
    const pluralArg =
      typeof values.count === 'number'
        ? values.count
        : typeof values.raw === 'number'
          ? values.raw
          : undefined;
    return pluralArg === undefined ? match : formatCount(pluralArg);
  });
}

/** Formats a plain template, preferring ICU parsing, then the shared formatter. */
function formatTemplateString(
  template: string,
  resolved: string,
  values: MessageValues,
  pluralOptions?: WarSliderPluralRules,
  numberingSystem?: string,
): string {
  const parsed = /^\s*\{[^,]+,\s*(plural|select)\s*,/i.test(template)
    ? parseIcuMessage(template)
    : null;
  if (parsed) {
    return formatMessageWithOptions(
      parsed,
      resolved,
      values,
      pluralOptions,
      numberingSystem,
    );
  }
  if (!pluralOptions && !numberingSystem) {
    return formatMessage(template, resolved, values);
  }
  return formatMessageWithOptions(
    template,
    resolved,
    values,
    pluralOptions,
    numberingSystem,
  );
}

function formatMessageWithOptions(
  message: Message,
  locale: string,
  values: MessageValues,
  pluralOptions?: WarSliderPluralRules,
  numberingSystem?: string,
): string {
  const formatCount = createCountFormatter(locale, numberingSystem);

  if (typeof message === 'string') {
    return fillMessageTokens(message, values, numberingSystem, formatCount);
  }

  const arg = Object.hasOwn(values, message.argument)
    ? values[message.argument]
    : undefined;
  if (message.type === 'select') {
    const selected =
      (arg !== undefined && Object.hasOwn(message.variants, String(arg))
        ? message.variants[String(arg)]
        : undefined) ?? message.variants.other;
    return formatMessageWithOptions(
      selected,
      locale,
      values,
      pluralOptions,
      numberingSystem,
    );
  }

  const count = typeof arg === 'number' && Number.isFinite(arg) ? arg : 0;
  const exactKey = `=${count}`;
  const category = getSliderPluralCategory(count, locale, pluralOptions);
  const chosen =
    (Object.hasOwn(message.variants, exactKey)
      ? message.variants[exactKey]
      : undefined) ??
    (Object.hasOwn(message.variants, category)
      ? message.variants[category]
      : undefined) ??
    message.variants.other;
  if (chosen === undefined) return formatCount(count);
  return formatMessageWithOptions(
    chosen,
    locale,
    { ...values, count },
    pluralOptions,
    numberingSystem,
  );
}


/** Formats a string, ICU plural/select template, or `Message` catalog entry safely. */
export function formatSliderMessage(
  template: unknown,
  locale = 'en',
  values: MessageValues = {},
  pluralOptions?: WarSliderPluralRules,
  numberingSystem?: string,
): string {
  const resolved = resolveLocale(locale);
  if (typeof template === 'string') {
    return formatTemplateString(
      template,
      resolved,
      values,
      pluralOptions,
      numberingSystem,
    );
  }
  if (template && typeof template === 'object') {
    const issues = validateMessage(template);
    if (issues.length === 0) {
      return formatMessageWithOptions(
        template as Message,
        resolved,
        values,
        pluralOptions,
        numberingSystem,
      );
    }
    const variants = (template as { variants?: Record<string, unknown> })
      .variants;
    if (variants && typeof variants.other === 'string') {
      return formatMessage(variants.other, resolved, values);
    }
  }
  return '';
}
