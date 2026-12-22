import './pagination-items.js';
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

/** Executes text for WarPagination. @exception default-path */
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

/** Executes loadLocale for WarPagination. @exception default-path */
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

/** Isolates a text so numbers keep their order inside right-to-left text. */
function formatIsolated(text: string): string {
  return `\u2068${text}\u2069`;
}

/** Picks the range sentence for the current preset, size and total mode. */
function formatRangeText(
  host: PaginationHost,
  info: ReturnType<PaginationHost['getRangeInfo']>,
  values: Record<string, string>,
  noun: string,
): string {
  const message = (key: string, extra?: Record<string, string | number>) =>
    host.text(key, extra);
  const total = info.totalItems;
  const range = formatIsolated(
    info.start === info.end
      ? values.start!
      : `${values.start}${host.rangeSeparator}${values.end}`,
  );
  if (host.unknownTotal) return message('paginationRangeUnknown', { range });
  if (host.infoPreset === 'page' || total === undefined)
    return message('paginationPageOf', {
      page: values.page!,
      count: values.pageCount!,
    });
  if (host.infoPreset === 'total')
    return message('paginationTotal', {
      total: values.total!,
      noun,
      count: total ?? 0,
    });
  if (host.narrow) return `${values.page} / ${values.pageCount}`;
  if (total === 1) return message('paginationRangeSingle', { noun });
  return message(
    host.totalMode === 'approximate'
      ? 'paginationRangeApproximate'
      : host.totalMode === 'lower-bound'
        ? 'paginationRangeLowerBound'
        : 'paginationRange',
    { range, total: formatIsolated(values.total!) },
  );
}

/** Computes infoText for WarPagination. */
export function formatInfoText(host: PaginationHost): string {
  const info = host.getRangeInfo();
  const message = (key: string, extra?: Record<string, string | number>) =>
    host.text(key, extra);
  if (host.loading) return message('paginationLoading');
  if (host.infoFormatter) return host.infoFormatter(info);
  const total = info.totalItems;
  const noun = host.noun(total);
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
  let text = formatRangeText(host, info, values, noun);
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

/** Executes announce for WarPagination. @exception default-path */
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

export { formatInfoText as infoText };
