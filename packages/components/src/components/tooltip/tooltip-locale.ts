import { css } from 'lit';
import { formatMessage, validateMessage, type Message } from '@warlockcode/warui-core';
import { resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import {
  abbreviateLabel,
  arrowMove,
  formatMeasure,
  formatWhen,
  labelDirection,
  parseDate,
  pseudoText,
  truncateMiddle,
  validLocale,
  type WarCollapsePseudo,
} from '../collapse/collapse-locale.js';

export {
  arrowMove,
  labelDirection,
  parseNumber,
  scriptLineHeight,
  validLocale,
  withNumbering,
} from '../collapse/collapse-locale.js';
export { inheritedDirection } from '../badge/badge-locale.js';

export const TOOLTIP_PSEUDO = ['off', 'expand', 'mirror', 'full'] as const;
export const TOOLTIP_BIDI = ['auto', 'ltr', 'rtl'] as const;
export const TOOLTIP_WRITING_MODES = [
  'horizontal-tb',
  'vertical-rl',
  'vertical-lr',
  'sideways-rl',
  'sideways-lr',
] as const;

type Options = Readonly<Record<string, string | number | boolean>>;

/** Everything a value needs to be shown in the locale of the tooltip. */
export interface TooltipValueOptions {
  value: number;
  format: string;
  locale: string;
  numberingSystem: string;
  numberFormat: Options | undefined;
  dateFormat: Options | undefined;
  calendar: string;
  timeZone: string;
  relativeDate: boolean;
  currency: string;
  unit: string;
  unitSystem: string;
}

/** Whether Intl knows the unit as a sanctioned simple unit. */
function sanctionedUnit(unit: string): boolean {
  if (!unit) return false;
  try {
    new Intl.NumberFormat('en', { style: 'unit', unit });
    return true;
  } catch {
    return false;
  }
}

/**
 * Formats the value as a number, percentage, currency, unit or date. `long`
 * gives the spoken form with full currency and unit names. Never throws.
 */
export function tooltipValueText(
  o: TooltipValueOptions,
  long: boolean,
): string {
  if (!Number.isFinite(o.value)) return '';
  if (o.format === 'date') {
    return formatWhen(parseDate(o.value), {
      locale: o.locale,
      dateFormat: o.dateFormat ?? (long ? { dateStyle: 'full' } : {}),
      calendar: o.calendar,
      timeZone: o.timeZone,
      numberingSystem: o.numberingSystem,
      relative: o.relativeDate,
      now: new Date(),
    });
  }
  const known = sanctionedUnit(o.unit);
  const numberFormat: Options = {
    ...(o.format === 'percent' ? { style: 'percent' } : {}),
    ...o.numberFormat,
  };
  const text = formatMeasure(o.value, {
    locale: o.locale,
    numberFormat,
    numberingSystem: o.numberingSystem,
    currency: o.format === 'currency' ? o.currency || 'USD' : '',
    unit: known ? o.unit : '',
    unitSystem: o.unitSystem,
    long,
  });
  return o.unit && !known ? `${text} ${o.unit}` : text;
}

export interface TooltipShownOptions {
  maxChars: number;
  abbreviate: boolean;
  locale: string;
  pseudo: WarCollapsePseudo;
}

/** Text as drawn on the screen: shortened safely, then pseudo-localised. Never spoken. @exception default-path */
export function tooltipShownText(text: string, o: TooltipShownOptions): string {
  if (!text) return text;
  const short =
    o.maxChars >= 2
      ? o.abbreviate
        ? abbreviateLabel(text, o.maxChars, o.locale)
        : truncateMiddle(text, o.maxChars)
      : text;
  return pseudoText(short, o.pseudo, false);
}

/** Direction that the author or the locale asked for, or undefined to inherit. @exception default-path */
export function explicitDirection(o: {
  pseudo: WarCollapsePseudo;
  dir: string | null;
  text: string;
  locale: string | undefined;
}): 'ltr' | 'rtl' | undefined {
  if (o.pseudo === 'mirror' || o.pseudo === 'full') return 'rtl';
  const own = o.dir?.trim().toLowerCase();
  if (own === 'ltr' || own === 'rtl') return own;
  if (own === 'auto') return labelDirection(o.text);
  const locale = validLocale(o.locale);
  return locale ? resolveDirection(locale) : undefined;
}

/** A message template, or undefined when it is missing or invalid. @exception default-path */
export function validTemplate(message: unknown): Message | undefined {
  return message != null && validateMessage(message).length === 0
    ? (message as Message)
    : undefined;
}

/** Text of a plural or select template for a count; empty when it cannot render. */
export function templateText(
  message: Message,
  locale: string,
  count: number,
): string {
  try {
    return formatMessage(message, locale, { count });
  } catch {
    return '';
  }
}

/** Plural category of a count; options such as `{ type: 'ordinal' }` are optional. */
export function pluralCategory(
  count: number,
  locale: string,
  options?: Intl.PluralRulesOptions,
): Intl.LDMLPluralRule {
  try {
    return new Intl.PluralRules(locale, options).select(count);
  } catch {
    return new Intl.PluralRules('en').select(count);
  }
}

/** Sorts labels by the rules of the locale; empty or missing labels go last. */
export function sortLabels(
  labels: readonly (string | null | undefined)[],
  locale: string,
  options?: Options,
): string[] {
  let collator: Intl.Collator;
  try {
    collator = new Intl.Collator(locale, options);
  } catch {
    collator = new Intl.Collator(locale);
  }
  return labels
    .map((label) => (typeof label === 'string' ? label : ''))
    .sort((a, b) =>
      a && b ? collator.compare(a, b) : Number(!a) - Number(!b),
    );
}

/** Language name for announcements, in the language itself. */
export function languageName(locale: string): string {
  try {
    return (
      new Intl.DisplayNames([locale], { type: 'language' }).of(locale) ?? locale
    );
  } catch {
    return locale;
  }
}

/** The control that an arrow key reaches, mirrored in right-to-left text. */
export function stepTarget<T>(
  items: readonly T[],
  current: number,
  key: string,
  direction: 'ltr' | 'rtl',
): T | undefined {
  const move = arrowMove(key, direction);
  if (!move || items.length === 0) return undefined;
  const next = move === 'next' ? current + 1 : current - 1;
  return items[Math.max(0, Math.min(items.length - 1, next))];
}

export const tooltipLocaleStyles = css`
  [data-locale-status] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [data-text],
  [data-title] {
    unicode-bidi: isolate;
  }
  [part~='tooltip'][data-isolate='false'] [data-text],
  [part~='tooltip'][data-isolate='false'] [data-title] {
    unicode-bidi: normal;
  }
  [data-shortcut] {
    unicode-bidi: isolate;
    direction: ltr;
  }
  :host(:dir(rtl)) [data-shortcut],
  [part~='tooltip'][dir='rtl'] [data-shortcut] {
    margin-inline-start: auto;
    text-align: end;
  }
  [part~='tooltip'][data-writing-mode^='vertical'] [data-icon],
  [part~='tooltip'][data-writing-mode^='vertical'] [data-shortcut] {
    text-orientation: upright;
  }
  [part~='tooltip'][data-writing-mode] {
    overflow: visible;
  }
`;
