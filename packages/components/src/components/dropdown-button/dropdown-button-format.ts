import type { WarDropdownButtonItem } from './dropdown-button-types.js';

/** The locale formatting the button needs from its element. */
export interface DropdownButtonFormat {
  readonly locale: string;
  number(value: number, options?: Intl.NumberFormatOptions): string;
  date(value: Date, options?: Intl.DateTimeFormatOptions): string;
}

/** The element settings that shape formatted entries. */
export interface DropdownButtonFormatContext {
  readonly format: DropdownButtonFormat;
  readonly numberFormat: Intl.NumberFormatOptions | undefined;
  readonly dateFormat: Intl.DateTimeFormatOptions | undefined;
}

/** Adds the locale-formatted count, amount and date of an entry as its meta text. */
export function localizeItem(
  item: WarDropdownButtonItem,
  context: DropdownButtonFormatContext,
): WarDropdownButtonItem {
  if (item.children)
    return {
      ...item,
      children: item.children.map((child) => localizeItem(child, context)),
    };
  const parts: string[] = [];
  if (item.count !== undefined) parts.push(context.format.number(item.count));
  if (item.amount !== undefined) {
    const style: Intl.NumberFormatOptions = item.currency
      ? { style: 'currency', currency: item.currency }
      : item.unit
        ? { style: 'unit', unit: item.unit }
        : {};
    parts.push(
      context.format.number(item.amount, { ...context.numberFormat, ...style }),
    );
  }
  if (item.date !== undefined)
    parts.push(context.format.date(new Date(item.date), context.dateFormat));
  return parts.length ? { ...item, meta: parts.join(' · ') } : item;
}

/** Builds the "N selected" text, picking the plural message for the locale. */
export function formatCountText(
  format: DropdownButtonFormat,
  pluralMessages: Partial<Record<Intl.LDMLPluralRule, string>> | undefined,
  count: number,
): string {
  const rule = new Intl.PluralRules(format.locale).select(count);
  const text =
    pluralMessages?.[rule] ?? pluralMessages?.other ?? '{count} selected';
  return text.replace('{count}', format.number(count));
}

/** Drops hidden and rule-rejected entries and localizes the rest, children included. */
export function keepVisibleItems(
  items: readonly WarDropdownButtonItem[],
  itemRule: ((item: WarDropdownButtonItem) => boolean) | undefined,
  context: DropdownButtonFormatContext,
): WarDropdownButtonItem[] {
  const out: WarDropdownButtonItem[] = [];
  for (const item of items) {
    if (item.hidden || itemRule?.(item) === false) continue;
    const next = localizeItem(item, context);
    out.push(
      next.children
        ? {
            ...next,
            children: keepVisibleItems(next.children, itemRule, context),
          }
        : next,
    );
  }
  return out;
}
