import { paginationRange } from './pagination-items.js';
import { catalogues, loaders } from './pagination-constants.js';
import type { PaginationHost } from './pagination-host.js';
import type { WarPagination } from './war-pagination.js';

/** Executes getDirection for WarPagination. */
export function getDirection(host: PaginationHost): 'ltr' | 'rtl' {
  return host.localize.direction;
}

/** Executes getMessage for WarPagination. */
export function getMessage(host: PaginationHost, key: string, values: Record<string, string | number> = {},): string {
  return host.text(key, values);
}

/** Executes text for WarPagination. */
export function text(host: PaginationHost, key: string, values: Record<string, string | number> = {},): string {
  const tag = (host.lang || host.localize.locale).toLowerCase();
  const language = tag.split('-')[0]!;
  const message =
    host.messages?.[key] ??
    catalogues.get(tag)?.[key] ??
    catalogues.get(language)?.[key];
  if (message === undefined) return host.localize.message(key, values);
  const template =
    typeof message === 'string'
      ? message
      : (message[
          new Intl.PluralRules(tag).select(Number(values.count ?? 0))
        ] ??
        message.other ??
        '');
  return template.replace(/\{(\w+)\}/g, (token, name: string) =>
    String(values[name] ?? token),
  );
}

/** Executes loadLocale for WarPagination. */
export function loadLocale(host: PaginationHost): void {
  const tag = (host.lang || host.localize.locale).toLowerCase();
  const loader = loaders.get(tag);
  if (!loader) return;
  loaders.delete(tag);
  void loader().then(
    (messages) => {
      (host.constructor as unknown as typeof WarPagination).registerLocale(tag, messages);
      host.requestUpdate();
      host.emit('locale-load', { locale: tag });
    },
    (error: unknown) => {
      loaders.set(tag, loader);
      host.emit('locale-error', { locale: tag, error });
    },
  );
}

/** Executes number for WarPagination. */
export function number(host: PaginationHost, value: number): string {
  const compact =
    host.numberNotation === 'compact' &&
    Math.abs(value) >= host.compactThreshold;
  return new Intl.NumberFormat(host.localize.locale, {
    numberingSystem: host.numberingSystem,
    ...host.numberFormatOptions,
    ...(compact ? { notation: 'compact' } : {}),
  }).format(value);
}

/** Executes noun for WarPagination. */
export function noun(host: PaginationHost, count: number | undefined): string {
  const one =
    new Intl.PluralRules(host.localize.locale).select(count ?? 2) === 'one';
  return one
    ? (host.itemLabel ?? host.text('paginationItem'))
    : (host.itemLabelPlural ??
        (host.itemLabel
          ? `${host.itemLabel}s`
          : host.text('paginationItems')));
}

/** Computes infoText for WarPagination. */
export function infoText(host: PaginationHost): string {
  const info = host.getRangeInfo();
  const message = (key: string, values?: Record<string, string | number>) =>
    host.text(key, values);
  if (host.loading) return message('paginationLoading');
  if (host.infoFormatter) return host.infoFormatter(info);
  const total = info.totalItems;
  const noun = host.noun(total);
  // Isolates keep the numbers in order inside right-to-left text.
  const isolate = (text: string) => `\u2068${text}\u2069`;
  const values: Record<string, string> = {
    start: host.number(info.start),
    end: host.number(info.end),
    total: total === undefined ? '' : host.number(total),
    page: host.number(info.page),
    pageCount: host.number(info.pageCount),
    noun,
  };
  if (host.infoTemplate)
    return host.infoTemplate.replace(
      /\{(\w+)\}/g,
      (token, key: string) => values[key] ?? token,
    );
  if (info.isEmpty) return message('paginationRangeEmpty', { noun });
  const range = isolate(
    info.start === info.end
      ? values.start!
      : `${values.start}${host.rangeSeparator}${values.end}`,
  );
  const pageOf = () =>
    message('paginationPageOf', {
      page: values.page!,
      count: values.pageCount!,
    });
  let text: string;
  if (host.unknownTotal) text = message('paginationRangeUnknown', { range });
  else if (host.infoPreset === 'page' || total === undefined) text = pageOf();
  else if (host.infoPreset === 'total')
    text = message('paginationTotal', {
      total: values.total!,
      noun,
      count: total ?? 0,
    });
  else if (host.narrow) text = `${values.page} / ${values.pageCount}`;
  else if (total === 1) text = message('paginationRangeSingle', { noun });
  else
    text = message(
      host.totalMode === 'approximate'
        ? 'paginationRangeApproximate'
        : host.totalMode === 'lower-bound'
          ? 'paginationRangeLowerBound'
          : 'paginationRange',
      { range, total: isolate(values.total!) },
    );
  if (
    host.unfilteredTotalItems !== undefined &&
    host.unfilteredTotalItems !== total
  )
    text += ` ${message('paginationFiltered', {
      total: host.number(host.unfilteredTotalItems),
    })}`;
  if (host.selectedCount > 0)
    text += `, ${message('paginationSelected', {
      selected: host.number(host.selectedCount),
    })}`;
  return text;
}

/** Executes announce for WarPagination. */
export function announce(host: PaginationHost): void {
  if (host.loading) return;
  const info = host.getRangeInfo();
  const key = [info.start, info.end, info.totalItems, info.page].join();
  if (key === host.rangeKey) return;
  const first = host.rangeKey === undefined;
  host.rangeKey = key;
  if (first) return;
  host.emit('range-change', info);
  if (!host.showInfo || !host.announceRangeChanges) return;
  clearTimeout(host.announceTimer);
  const say = () => {
    host.announcement =
      host.announceFormatter?.(host.getRangeInfo()) ?? host.infoText;
    host.emit('announce', { message: host.announcement });
  };
  if (host.announceDebounce > 0)
    host.announceTimer = setTimeout(say, host.announceDebounce);
  else queueMicrotask(say);
}
