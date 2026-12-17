import type { MessageValues } from '@warlockcode/warui-core';
import { detectDirection, resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import type { DividerHost } from './divider-host.js';
import type { WarDivider } from './war-divider.js';

/** Computes effectiveLocale for WarDivider. */
export function effectiveLocale(host: DividerHost): string {
  try {
    return (
      Intl.getCanonicalLocales(
        host.locale?.trim() || host.lang || host.i18n.locale,
      )[0] ?? host.i18n.locale
    );
  } catch {
    return host.i18n.locale;
  }
}

/** Computes resolvedDirection for WarDivider. */
export function resolvedDirection(host: DividerHost): 'ltr' | 'rtl' {
  const dir = host.getAttribute('dir')?.trim().toLowerCase();
  if (dir === 'ltr' || dir === 'rtl') return dir;
  if (host.pseudoLocale === 'mirror' || host.pseudoLocale === 'full')
    return 'rtl';
  if (dir === 'auto')
    return detectDirection(host.labelText) ?? host.direction;
  return resolveDirection(
    host.effectiveLocale,
    undefined,
    host.ownerDocument.documentElement.dir || host.direction,
  );
}

/** Executes setMessages for WarDivider. */
export function setMessages(host: DividerHost, locale: string, messages: Readonly<Record<string, unknown>>,): Record<string, string[]> {
  const rejected = host.catalog.register(locale, messages);
  host.requestUpdate();
  return rejected;
}

/** Executes formatMessage for WarDivider. */
export function formatMessage(host: DividerHost, key: string, values?: MessageValues): string {
  return host.catalog.format(key, host.effectiveLocale, values);
}

/** Executes pluralCategory for WarDivider. */
export function pluralCategory(host: DividerHost, count: number): Intl.LDMLPluralRule {
  return new Intl.PluralRules(host.effectiveLocale).select(count);
}

/** Executes sortLabels for WarDivider. */
export function sortLabels(host: DividerHost, labels: readonly (string | null | undefined)[]): string[] {
  let collator: Intl.Collator;
  try {
    collator = new Intl.Collator(host.effectiveLocale);
  } catch {
    collator = new Intl.Collator();
  }
  return labels
    .map((value, index) => ({ value: value ?? '', index }))
    .sort(
      (a, b) =>
        (!a.value ? 1 : !b.value ? -1 : collator.compare(a.value, b.value)) ||
        a.index - b.index,
    )
    .map(({ value }) => value);
}

/** Executes pseudoText for WarDivider. */
export function pseudoText(host: DividerHost, value: string): string {
  if (!value || !host.pseudoLocale || host.pseudoLocale === 'off')
    return value;
  if (host.pseudoLocale === 'mirror') return `⁧${value}⁩`;
  const accents: Record<string, string> = {
    a: 'à',
    e: 'é',
    i: 'î',
    o: 'ö',
    u: 'ü',
    c: 'ç',
    n: 'ñ',
    A: 'Å',
    E: 'É',
    I: 'Î',
    O: 'Ö',
    U: 'Ü',
  };
  const translated = value.replace(
    /[aeioucAEIOUC]/g,
    (char) => accents[char] ?? char,
  );
  return `!! [${translated}${'~'.repeat(Math.ceil(value.length * 0.4))}]`;
}
