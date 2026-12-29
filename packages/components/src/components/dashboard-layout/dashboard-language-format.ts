/** Fills a catalog text: plurals, `{name}` slots, doubled braces, digits and isolation. */
import type { DashboardMessage } from './dashboard-language-types.js';

export interface DashboardFormatOptions {
  numberingSystem?: string;
  numberFormatOptions?: Intl.NumberFormatOptions;
  isolate?: boolean | { except: readonly string[] };
  onUnknown?: (name: string) => void;
}

const MARKS = /[\u2066-\u2069\u202A-\u202E]/g;
const SLOTS = /\{\{|\}\}|\{([\w.-]+)\}|#/g;

/** The numbering system to use; one the platform does not know becomes `latn`. */
export function getNumberingSystem(name?: string): string | undefined {
  if (!name) return undefined;
  const known = (
    Intl as { supportedValuesOf?: (key: string) => string[] }
  ).supportedValuesOf?.('numberingSystem');
  return !known || known.includes(name) ? name : 'latn';
}

/** A number in the digits and separators of the locale. */
export function formatDashboardNumber(
  value: number,
  locale: string,
  options: DashboardFormatOptions = {},
): string {
  return new Intl.NumberFormat(locale, {
    ...options.numberFormatOptions,
    numberingSystem: getNumberingSystem(options.numberingSystem),
  }).format(value);
}

/** The template of a plural for this count: `=n` first, then the category, then `other`. */
function getPluralTemplate(
  message: Exclude<DashboardMessage, string | ((...a: never[]) => string)>,
  values: Record<string, unknown>,
  locale: string,
): { template: DashboardMessage; count: number | undefined } {
  const core = 'variants' in message ? message : undefined;
  const variants = (core?.variants ?? message) as Record<
    string,
    DashboardMessage
  >;
  const argument = values[core?.argument ?? 'count'];
  if (core?.type === 'select')
    return {
      template: variants[String(argument)] ?? variants['other']!,
      count: undefined,
    };
  const count = Number(argument ?? 0);
  const template =
    variants[`=${count}`] ??
    variants[new Intl.PluralRules(locale).select(count)] ??
    variants['other']!;
  return { template, count };
}

/** One inserted value: numbers in locale digits, texts in their own direction. */
function formatValue(
  name: string,
  value: unknown,
  locale: string,
  options: DashboardFormatOptions,
): string {
  if (typeof value === 'number')
    return formatDashboardNumber(value, locale, options);
  const { isolate = true } = options;
  const isBare =
    isolate === false ||
    (typeof isolate === 'object' && isolate.except.includes(name));
  if (isBare) return String(value);
  return `\u2068${String(value).replace(MARKS, '')}\u2069`;
}

/**
 * The text of a catalog entry for these values. An unknown `{name}` stays as
 * written; `{{` and `}}` are literal braces; values are inserted as plain text.
 */
export function formatDashboardMessage(
  message: DashboardMessage,
  values: Record<string, unknown>,
  locale: string,
  options: DashboardFormatOptions = {},
  count?: number,
): string {
  if (typeof message === 'function') return String(message(values, locale));
  if (typeof message !== 'string') {
    const next = getPluralTemplate(message, values, locale);
    return formatDashboardMessage(
      next.template,
      values,
      locale,
      options,
      next.count ?? count,
    );
  }
  return message.replace(SLOTS, (match, name: string | undefined) => {
    if (match === '{{') return '{';
    if (match === '}}') return '}';
    if (match === '#')
      return count === undefined
        ? match
        : formatDashboardNumber(count, locale, options);
    if (Object.hasOwn(values, name!))
      return formatValue(name!, values[name!], locale, options);
    options.onUnknown?.(name!);
    return match;
  });
}
