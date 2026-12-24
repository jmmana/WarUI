import {
  normalizeText,
  type NormalizeOptions,
} from '@warlockcode/warui-core/listbox/text-normalizer';
import { formatBytes } from '../file-uploader/format.js';
import { isFolder } from './file-manager-source.js';
import type {
  WarFileItem,
  WarFileSortDirection,
  WarFileSortKey,
} from './file-manager-types.js';

const LOOSE: NormalizeOptions = { ignoreDiacritics: true };

type Translate = (key: string, values?: Record<string, string>) => string;

/** The text of the type column: folder, or the extension of the name. */
export function getTypeLabel(item: WarFileItem, message: Translate): string {
  if (isFolder(item)) return message('fileManager.folder');
  const dot = item.name.lastIndexOf('.');
  const extension = dot > 0 ? item.name.slice(dot + 1) : '';
  return extension && extension.length <= 8
    ? message('fileManager.fileType', { extension: extension.toUpperCase() })
    : message('fileManager.file');
}

/** The text of the size column; folders have none. */
export function getSizeLabel(item: WarFileItem, locale: string): string {
  if (isFolder(item) || item.size === undefined) return '';
  return formatBytes(item.size, { locale });
}

const getTime = (value: WarFileItem['modified']): number => {
  const time = value === undefined ? NaN : new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
};

/** The day of the last change, in the given language. */
export function getDateLabel(item: WarFileItem, locale: string): string {
  const time = getTime(item.modified);
  // A day without a time is that day everywhere, not midnight in London.
  const isDay = /^\d{4}-\d{2}-\d{2}$/.test(String(item.modified));
  return time
    ? new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        ...(isDay ? { timeZone: 'UTC' } : {}),
      }).format(time)
    : '';
}

export interface ViewOptions {
  query: string;
  sortBy: WarFileSortKey;
  sortDirection: WarFileSortDirection;
  locale: string;
  message: Translate;
}

/** True when a name holds the normalized query. */
const isMatch = (name: string, query: string, locale: string): boolean =>
  normalizeText(name, LOOSE, locale).text.includes(query);

/** The items on screen: filtered by the query, folders first, then sorted. */
export function getVisibleItems(
  items: readonly WarFileItem[],
  options: ViewOptions,
): WarFileItem[] {
  const { locale, sortBy, message } = options;
  const query = normalizeText(options.query.trim(), LOOSE, locale).text;
  const list = query
    ? items.filter((item) => isMatch(item.name, query, locale))
    : [...items];
  const sign = options.sortDirection === 'desc' ? -1 : 1;
  const collator = new Intl.Collator(locale, {
    numeric: true,
    sensitivity: 'base',
  });
  const compare = (a: WarFileItem, b: WarFileItem): number => {
    if (sortBy === 'size') return (a.size ?? 0) - (b.size ?? 0);
    if (sortBy === 'modified') return getTime(a.modified) - getTime(b.modified);
    if (sortBy === 'type')
      return collator.compare(
        getTypeLabel(a, message),
        getTypeLabel(b, message),
      );
    return 0;
  };
  return list.sort(
    (a, b) =>
      Number(isFolder(b)) - Number(isFolder(a)) ||
      sign * (compare(a, b) || collator.compare(a.name, b.name)),
  );
}
