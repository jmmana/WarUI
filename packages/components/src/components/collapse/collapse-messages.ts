import { abbreviateLabel, formatMeasure, formatWhen, labelDirection, parseDate, truncateMiddle, validLocale } from './collapse-locale.js';
import { copy } from './collapse-constants.js';
import type { CollapseHost } from './collapse-host.js';
import type { WarCollapse } from './war-collapse.js';

/** Computes direction for WarCollapse. */
export function direction(host: CollapseHost): 'ltr' | 'rtl' {
  if (host.pseudoLocale === 'mirror' || host.pseudoLocale === 'full')
    return 'rtl';
  if (host.getAttribute('dir')?.trim().toLowerCase() === 'auto')
    return labelDirection(host.headerTitle) ?? host.i18n.direction;
  return host.i18n.direction;
}

/** Executes setMessages for WarCollapse. */
export function setMessages(host: CollapseHost, locale: string, catalog: Readonly<Record<string, unknown>>,): Record<string, string[]> {
  const rejected = host.catalog.register(locale, catalog);
  host.requestUpdate();
  return rejected;
}

/** Executes formatMessage for WarCollapse. */
export function formatMessage(host: CollapseHost, key: string, values?: Record<string, string | number>): string {
  return host.i18n.message(key, values);
}

/** Executes pluralCategory for WarCollapse. */
export function pluralCategory(host: CollapseHost, count: number): Intl.LDMLPluralRule {
  return new Intl.PluralRules(host.i18n.locale).select(count);
}

/** Executes sortLabels for WarCollapse. */
export function sortLabels(host: CollapseHost, labels: readonly (string | null | undefined)[]): string[] {
  let collator: Intl.Collator;
  try {
    collator = new Intl.Collator(host.i18n.locale, host.collator);
  } catch {
    collator = new Intl.Collator(host.i18n.locale);
  }
  const text = labels.map((label) =>
    typeof label === 'string' ? label : '',
  );
  return text.sort((a, b) =>
    a && b ? collator.compare(a, b) : Number(!a) - Number(!b),
  );
}

/** Computes numberLocale for WarCollapse. */
export function numberLocale(host: CollapseHost): string {
  return validLocale(host.formatLocale) ?? host.i18n.locale;
}

/** Executes metaText for WarCollapse. */
export function metaText(host: CollapseHost, long: boolean): string {
  const amount = formatMeasure(host.amount, {
    locale: host.numberLocale,
    numberFormat: host.numberFormat ?? {},
    numberingSystem: host.numberingSystem,
    currency: host.currency,
    unit: host.unit,
    unitSystem: host.unitSystem,
    long,
  });
  const when = formatWhen(parseDate(host.date), {
    locale: host.numberLocale,
    dateFormat: host.dateFormat ?? {},
    calendar: host.calendar,
    timeZone: host.timeZone,
    numberingSystem: host.numberingSystem,
    relative: host.relativeDate,
    now: new Date(),
  });
  return [amount, when].filter(Boolean).join(long ? '. ' : ' · ');
}

/** Computes headerTitle for WarCollapse. */
export function headerTitle(host: CollapseHost): string {
  return copy(host.header) || host.displayName;
}

/** Executes shortenTitle for WarCollapse. */
export function shortenTitle(host: CollapseHost, title: string): string {
  const max = host.maxLabelLength;
  if (!(max >= 2)) return title;
  return host.abbreviate
    ? abbreviateLabel(title, max, host.i18n.locale)
    : truncateMiddle(title, max);
}

/** Computes contentText for WarCollapse. */
export function contentText(host: CollapseHost): string {
  return (host.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** Executes syncLang for WarCollapse. */
export function syncLang(host: CollapseHost): void {
  const locale = validLocale(host.locale);
  if (locale) {
    host.setAttribute('lang', locale);
    host.langOwned = true;
  } else if (host.langOwned) {
    host.removeAttribute('lang');
    host.langOwned = false;
  }
  host.i18n.refresh();
}

/** Executes reportLocale for WarCollapse. */
export function reportLocale(host: CollapseHost): void {
  const locale = host.i18n.locale;
  const direction = host.direction;
  const before = host.seenLocale;
  host.seenLocale = { locale, direction };
  if (!before || (before.locale === locale && before.direction === direction))
    return;
  host.emit('locale-change', { locale, previous: before.locale, direction });
  let language = locale;
  try {
    language =
      new Intl.DisplayNames(locale, { type: 'language' }).of(locale) ??
      locale;
  } catch {
    // Keep the language tag.
  }
  host.announce(
    host.i18n.message('collapseLocaleChanged', { language }),
    'locale',
  );
}
