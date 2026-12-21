import { formatMessage, lookupLocale, mirrorSeparator } from './breadcrumb-extras.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';
import type { WarBreadcrumbItem } from './breadcrumb-types.js';

/** Executes switchLocale for WarBreadcrumb. */
export function applyLocale(host: BreadcrumbHost, locale: string): void {
  const previous = host.effectiveLocale;
  const route = lookupLocale(host.localeRoutes, locale, host.fallbackLocales);
  if (Array.isArray(route)) host.items = route as WarBreadcrumbItem[];
  else if (typeof route === 'string') {
    const old = lookupLocale(host.localeRoutes, previous, []);
    const from = typeof old === 'string' ? old : '';
    host.items = host.items.map((item) =>
      item.href && from && item.href.startsWith(from)
        ? { ...item, href: route + item.href.slice(from.length) }
        : item.href && !from
          ? { ...item, href: route + item.href }
          : item,
    );
  }
  host.locale = locale;
  host.emit('breadcrumb-locale-change', { locale, previous });
  host.dispatchEvent(
    new CustomEvent('localechange', {
      detail: { locale, previous },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Computes effectiveLocale for WarBreadcrumb. */
export function getEffectiveLocale(host: BreadcrumbHost): string {
  return host.locale || host.localize.locale;
}

/** Computes effectiveSeparator for WarBreadcrumb. */
export function getEffectiveSeparator(host: BreadcrumbHost): string {
  const local = lookupLocale(
    host.localeSeparators,
    host.effectiveLocale,
    host.fallbackLocales,
  );
  const base = local ?? host.separator;
  return host.mirrorSeparators
    ? mirrorSeparator(base, host.direction === 'rtl')
    : base;
}

/** Executes msg for WarBreadcrumb. */
export function getMessage(host: BreadcrumbHost, key: string, values?: Record<string, string | number>): string {
  const own = host.messages?.[key];
  if (own !== undefined)
    return host.messageFormat === 'icu'
      ? formatMessage(own, values ?? {}, host.effectiveLocale)
      : own.replace(/\{(\w+)\}/g, (all, name: string) =>
          values && name in values ? String(values[name]) : all,
        );
  const text = host.localize.message(key, values);
  return host.messageFormat === 'icu'
    ? formatMessage(text, values ?? {}, host.effectiveLocale)
    : text;
}

/** Executes setMessages for WarBreadcrumb. */
export function setMessages(host: BreadcrumbHost, messages: Readonly<Record<string, string>>): void {
  host.messages = { ...host.messages, ...messages };
}

/** Executes plural for WarBreadcrumb. */
export function formatPlural(host: BreadcrumbHost, template: string, n: number): string {
  return formatMessage(template, { n }, host.effectiveLocale);
}
