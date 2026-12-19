import { pseudo, type WarSidebarItem } from './sidebar-model.js';
import type { SidebarHost } from './sidebar-host.js';
import type { WarSidebar } from './war-sidebar.js';

/** Executes text for WarSidebar. */
export function text(host: SidebarHost, key: string, values?: Record<string, string | number>): string {
  const own = host.messages?.[key];
  if (own === undefined) {
    const message = host.localize.message(key, values);
    return host.pseudoLocale ? pseudo(message) : message;
  }
  // Plural variants are written as `key.one`, `key.other` and so on.
  const count = values?.['count'];
  const template =
    typeof count === 'number'
      ? (host.messages?.[
          `${key}.${new Intl.PluralRules(host.localize.locale).select(count)}`
        ] ?? own)
      : own;
  return template.replace(/\{(\w+)\}|#/g, (match, name: string | undefined) =>
    String(values?.[name ?? 'count'] ?? match),
  );
}

/** Executes number for WarSidebar. */
export function number(host: SidebarHost, value: number, options: Intl.NumberFormatOptions = {},): string {
  return new Intl.NumberFormat(host.localize.locale, {
    ...host.numberFormat,
    ...options,
    ...(host.numberingSystem
      ? { numberingSystem: host.numberingSystem }
      : {}),
  }).format(value);
}

/** Executes date for WarSidebar. */
export function date(host: SidebarHost, value: string | number | Date): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const locale = host.localize.locale;
  if (host.dateFormat === 'relative') {
    const seconds = (date.getTime() - (host.clock?.() ?? Date.now())) / 1000;
    const [unit, length] =
      Math.abs(seconds) >= 86400
        ? (['day', 86400] as const)
        : Math.abs(seconds) >= 3600
          ? (['hour', 3600] as const)
          : (['minute', 60] as const);
    return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(
      Math.round(seconds / length),
      unit,
    );
  }
  return new Intl.DateTimeFormat(locale, {
    ...(host.dateFormat ?? { dateStyle: 'medium' }),
    ...(host.timeZone ? { timeZone: host.timeZone } : {}),
    ...(host.calendar ? { calendar: host.calendar } : {}),
  }).format(date);
}

/** Executes name for WarSidebar. */
export function name(host: SidebarHost, item: WarSidebarItem): string {
  const locale = host.localize.locale;
  const label =
    host.saved.renamed?.[item.id] ??
    item.labels?.[locale] ??
    item.labels?.[locale.split('-')[0] ?? ''] ??
    item.label;
  return host.pseudoLocale ? pseudo(label) : label;
}

/** Executes details for WarSidebar. */
export function details(host: SidebarHost, item: WarSidebarItem): string {
  const parts: string[] = [];
  if (item.value !== undefined)
    parts.push(
      host.number(
        item.value,
        item.currency
          ? { style: 'currency', currency: item.currency }
          : item.unit
            ? { style: 'unit', unit: item.unit }
            : {},
      ),
    );
  if (item.date !== undefined) parts.push(host.date(item.date));
  return parts.join(' · ');
}

/** Executes badge for WarSidebar. */
export function badge(host: SidebarHost, item: WarSidebarItem): string {
  if (typeof item.badge !== 'number') return item.badge ?? '';
  return item.badge > host.maxBadge
    ? `${host.number(host.maxBadge)}+`
    : host.number(item.badge);
}
