import type { WarDataViewItem } from './types.js';
import { weekBounds, resolveFirstDay } from './i18ncalendar.js';
import { type WarDataViewFacetPreset, type WarDataViewFacet, EMPTY, type WarDataViewDateValue, type WarDataViewTagValue, type WarDataViewRangeValue, type FacetOptionCount } from './facets-types.js';

export const DEFAULT_PRESETS: WarDataViewFacetPreset[] = [
  { id: 'today', label: 'Today' },
  { id: 'last7', label: 'Last 7 days' },
  { id: 'last30', label: 'Last 30 days' },
  { id: 'thisMonth', label: 'This month' },
];


/** Normalized string values of an item for a facet; arrays expand, duplicates collapse. */
export function facetValues(
  item: WarDataViewItem,
  facet: WarDataViewFacet,
): string[] {
  const raw = item[facet.field];
  const list = Array.isArray(raw) ? raw : [raw];
  const out = new Set<string>();
  for (const value of list) {
    if (value === null || value === undefined || value === '') {
      if (facet.includeEmpty) out.add(EMPTY);
      continue;
    }
    const text =
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean'
        ? String(value)
        : '';
    if (text)
      out.add(
        facet.type === 'tag' && facet.caseInsensitiveTags
          ? text.toLowerCase()
          : text,
      );
  }
  return [...out];
}


/** Day key (YYYY-MM-DD) of a date-like value in a time zone; null when invalid. */
export function dayKey(value: unknown, timeZone = 'UTC'): string | null {
  const date =
    value instanceof Date
      ? value
      : typeof value === 'number' || typeof value === 'string'
        ? new Date(value)
        : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}


function shiftDay(key: string, days: number): string {
  const date = new Date(`${key}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}


/** Inclusive from/to day keys of a date selection; an open end is undefined. */
export function dateBounds(
  value: WarDataViewDateValue,
  facet: WarDataViewFacet,
  now: Date,
): { from?: string; to?: string } {
  const today = dayKey(now, facet.timeZone) ?? '';
  switch (value.preset) {
    case 'today':
      return { from: today, to: today };
    case 'last7':
      return { from: shiftDay(today, -6), to: today };
    case 'last30':
      return { from: shiftDay(today, -29), to: today };
    case 'thisWeek':
      return weekBounds(
        today,
        resolveFirstDay(facet.weekLocale ?? 'en-US', facet.firstDayOfWeek),
      );
    case 'thisMonth':
      return { from: `${today.slice(0, 8)}01`, to: today };
    default:
      return { from: value.from, to: value.to };
  }
}


export function isFacetActive(value: unknown): boolean {
  if (Array.isArray(value)) return value.length > 0;
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return Array.isArray(v.values)
    ? v.values.length > 0
    : Object.values(v).some((x) => x !== undefined && x !== '');
}


export function matchesFacet(
  item: WarDataViewItem,
  facet: WarDataViewFacet,
  value: unknown,
  now: Date,
): boolean {
  if (!isFacetActive(value)) return true;
  if (facet.type === 'checkbox') {
    const wanted = value as string[];
    return facetValues(item, facet).some((v) => wanted.includes(v));
  }
  if (facet.type === 'tag') {
    const tag = value as WarDataViewTagValue;
    const have = facetValues(item, facet);
    const wanted = facet.caseInsensitiveTags
      ? tag.values.map((v) => v.toLowerCase())
      : tag.values;
    return (tag.mode ?? facet.matchMode ?? 'any') === 'all'
      ? wanted.every((v) => have.includes(v))
      : wanted.some((v) => have.includes(v));
  }
  if (facet.type === 'range') {
    const range = value as WarDataViewRangeValue;
    const number = Number(item[facet.field]);
    if (
      item[facet.field] === null ||
      item[facet.field] === '' ||
      !Number.isFinite(number)
    )
      return false;
    const inclusive = facet.inclusive !== false;
    const low =
      range.min === undefined ||
      (inclusive ? number >= range.min : number > range.min);
    const high =
      range.max === undefined ||
      (inclusive ? number <= range.max : number < range.max);
    return low && high;
  }
  const key = dayKey(item[facet.field], facet.timeZone);
  if (!key) return false;
  const { from, to } = dateBounds(value as WarDataViewDateValue, facet, now);
  const cut = facet.granularity === 'month' ? 7 : 10;
  const at = key.slice(0, cut);
  return (!from || at >= from.slice(0, cut)) && (!to || at <= to.slice(0, cut));
}


/** Options with counts over the given items, ordered per the facet settings. */
export function countOptions(
  items: WarDataViewItem[],
  facet: WarDataViewFacet,
  selected: string[],
): FacetOptionCount[] {
  const counts = new Map<string, number>();
  for (const option of facet.options ?? []) counts.set(option.value, 0);
  for (const item of items)
    for (const value of facetValues(item, facet))
      counts.set(value, (counts.get(value) ?? 0) + 1);
  for (const value of selected) if (!counts.has(value)) counts.set(value, 0);
  const labels = new Map(
    (facet.options ?? []).map((o) => [o.value, o.label ?? o.value]),
  );
  const list = [...counts].map(([value, count]) => ({
    value,
    count,
    label: value === EMPTY ? '(Empty)' : (labels.get(value) ?? value),
  }));
  const by = facet.sortOptionsBy ?? 'count';
  list.sort(
    typeof by === 'function'
      ? by
      : by === 'label'
        ? (a, b) => a.label.localeCompare(b.label)
        : (a, b) => b.count - a.count || a.label.localeCompare(b.label),
  );
  return list;
}
