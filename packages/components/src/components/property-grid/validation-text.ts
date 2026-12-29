/** The words of a result: the rule's, the grid's or the locale bundle's. */
import { lookupMessage } from '../../base/messages.js';
import { devWarn } from '../../base/dev-warn.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { type WarValidationOptions } from './validation-options.js';
import { type WarValidationMessage } from './validation-rule-types.js';

export interface TextSource {
  readonly options: WarValidationOptions;
  readonly locale: () => string;
  /** The grid's own translation, with what the app overrides. */
  readonly text: (key: string, values?: MessageValues) => string;
}

const missing = new Set<string>();

/** A built-in text of validation in the active locale. */
export function getWords(
  source: TextSource,
  name: string,
  values?: MessageValues,
): string {
  const key = `propertyGridRule${name}`;
  const own = source.options.locale;
  const locale = own ?? source.locale();
  const language = locale.split('-')[0]!;
  const found = own
    ? lookupMessage(key, own, values)
    : source.text(key, values);
  if (
    language !== 'en' &&
    !missing.has(language) &&
    found === lookupMessage(key, 'en', values)
  ) {
    missing.add(language);
    devWarn(
      'war-property-grid',
      `No validation text for "${locale}": English is shown.`,
    );
  }
  return found;
}

const formatValue = (value: unknown, locale: string): string => {
  if (value instanceof Date)
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(
      value,
    );
  if (typeof value === 'number')
    return new Intl.NumberFormat(locale).format(value);
  if (typeof value === 'string') return value;
  if (typeof value === 'bigint' || typeof value === 'boolean')
    return String(value);
  return value === undefined || value === null ? '' : JSON.stringify(value);
};

function formatTemplate(
  message: WarValidationMessage,
  values: Record<string, unknown>,
  locale: string,
): string {
  if (typeof message === 'function') return message(values as never, locale);
  return message.replace(/\{(label|min|max|actual)\}/g, (_, name: string) =>
    formatValue(values[name], locale),
  );
}

/** The words of a broken rule: `own` wins over the grid's, then the bundle. */
export function formatBroken(
  source: TextSource,
  key: string,
  values: Record<string, unknown>,
  own: WarValidationMessage | undefined,
  ruleId: string,
): string {
  const locale = source.options.locale ?? source.locale();
  const message = own ?? source.options.validationMessages?.[ruleId];
  if (message !== undefined) return formatTemplate(message, values, locale);
  const shown: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(values))
    // Plural forms need the number itself.
    shown[name] =
      typeof value === 'number' &&
      /(Chars|Items)$/.test(key) &&
      name !== 'actual'
        ? value
        : formatValue(value, locale);
  return getWords(source, key, shown);
}
