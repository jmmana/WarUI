import { pluralMessage, pseudoText, safeNumber } from './switch-format.js';
import type { SwitchHost } from './switch-host.js';

/** Computes activeLocale for WarSwitch. @exception default-path */
export function activeLocale(host: SwitchHost): string {
  return host.locale || host.i18n.locale;
}

/** Executes msg for WarSwitch. @exception default-path */
export function msg(host: SwitchHost, key: string, values?: { [name: string]: string }): string {
  const own = host.messages?.[key];
  const text = own
    ? own.replace(/\{(\w+)\}/g, (all, name: string) => values?.[name] ?? all)
    : host.i18n.message(key, values);
  return host.pseudoLocale ? pseudoText(text) : text;
}

/** Executes setMessages for WarSwitch. */
export function setMessages(host: SwitchHost, messages: { [key: string]: string }): void {
  host.messages = { ...host.messages, ...messages };
}

/** Executes numberOptions for WarSwitch. */
export function numberOptions(host: SwitchHost, extra: Intl.NumberFormatOptions = {},): Intl.NumberFormatOptions {
  return {
    ...(host.abbreviate ? { notation: 'compact' as const } : {}),
    ...(host.numberingSystem
      ? { numberingSystem: host.numberingSystem }
      : {}),
    ...extra,
    ...host.numberFormat,
  };
}

/** Computes formattedValues for WarSwitch. @exception default-path */
export function formattedValues(host: SwitchHost): string {
  const parts: string[] = [];
  const locale = host.activeLocale;
  if (host.count !== undefined && Number.isFinite(host.count)) {
    const number = safeNumber(host.count, locale, host.numberOptions());
    parts.push(
      host.countForms
        ? pluralMessage(host.countForms, host.count, locale, number)
        : number,
    );
  }
  if (host.amount !== undefined && Number.isFinite(host.amount))
    parts.push(
      safeNumber(
        host.amount,
        locale,
        host.numberOptions(
          host.currency
            ? { style: 'currency', currency: host.currency }
            : host.unit
              ? { style: 'unit', unit: host.unit }
              : {},
        ),
      ),
    );
  return parts.join(' · ');
}

/** Executes sortedLabels for WarSwitch. */
export function sortedLabels(host: SwitchHost): string[] {
  const labels = (host.group ? host.members() : [host]).map(
    (m) => m.accessibleName,
  );
  return labels.sort(
    new Intl.Collator(host.activeLocale, host.collator).compare,
  );
}

/** Computes rtl for WarSwitch. */
export function rtl(host: SwitchHost): boolean {
  return getComputedStyle(host).direction === 'rtl';
}
