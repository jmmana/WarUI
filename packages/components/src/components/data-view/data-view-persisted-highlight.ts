import type { DataViewHost } from './data-view-host.js';
import { dev, toText, display } from './data-view-constants.js';
import type { WarDataView } from './war-data-view.js';
import type {
  WarDataViewItem,
  WarDataViewHighlight,
  WarDataViewTemplateResult,
} from './types.js';
import { html } from 'lit';
import { dataViewFeatures as F } from './features.js';
import { stripEl } from './data-view-masonry-strip-index.js';
import { storage, storageName } from './data-view-responsive-templates.js';

/** Executes restorePersisted for WarDataView. */
export function applyPersisted(host: DataViewHost): void {
  if (!host.persistLayout || host.persistRestored) return;
  host.persistRestored = true;
  try {
    const raw = storage(host)?.getItem(storageName(host));
    if (!raw) return;
    const saved = JSON.parse(raw) as Record<string, unknown>;
    const before = host.layout;
    if (
      host.persistFields.includes('layout') &&
      typeof saved.layout === 'string' &&
      (!host.layoutModes.length || host.layoutModes.includes(saved.layout))
    )
      host.layout = saved.layout;
    if (
      host.persistFields.includes('density') &&
      typeof saved.density === 'string'
    )
      host.density = saved.density as typeof host.density;
    if (
      host.persistFields.includes('columns') &&
      typeof saved.columns === 'number'
    )
      host.gridColumns = saved.columns;
    if (host.layout !== before) host.announcement = `Layout: ${host.layout}`;
  } catch {
    if (dev()) console.warn('WarDataView: persisted layout is unreadable');
    try {
      storage(host)?.removeItem(storageName(host));
    } catch {
      /* storage unavailable */
    }
  }
}
/** Executes savePersisted for WarDataView. */
export function setPersisted(host: DataViewHost): void {
  if (!host.persistLayout || !host.persistRestored) return;
  const all = {
    layout: host.layout,
    density: host.density,
    columns: host.gridColumns,
  };
  const value = Object.fromEntries(
    host.persistFields.map((field) => [field, all[field]]),
  );
  try {
    storage(host)?.setItem(storageName(host), JSON.stringify(value));
  } catch {
    if (dev()) console.warn('WarDataView: storage unavailable, not persisting');
  }
}
/** Executes clearPersistedLayout for WarDataView. */
export function closePersistedLayout(host: DataViewHost): void {
  try {
    storage(host)?.removeItem(storageName(host));
  } catch {
    /* storage unavailable */
  }
}
/** Executes isRtl for WarDataView. */
export function isRtl(host: DataViewHost): boolean {
  if (host.dir === 'rtl') return true;
  if (host.dir === 'ltr') return false;
  return getComputedStyle(host).direction === 'rtl';
}
/** Executes syncPointer for WarDataView. */
export function syncPointer(host: DataViewHost): void {
  const coarse = Boolean(
    (host.pointerAdaptive || host.coarsePointerSafeguard) &&
    globalThis.matchMedia?.('(any-pointer: coarse)').matches,
  );
  host.toggleAttribute('data-coarse', coarse);
}
/** Executes placeCustom for WarDataView. */
export function getPlaceCustom(self: DataViewHost): void {
  const definition = (
    self.constructor as unknown as typeof WarDataView
  ).customLayouts.get(self.layout);
  const host = stripEl(self);
  if (!definition || !host) return;
  const rows = [...host.querySelectorAll<HTMLElement>(':scope > [role="row"]')];
  try {
    const sizes = rows.map((row) =>
      definition.measure
        ? definition.measure(row)
        : { width: row.offsetWidth, height: row.offsetHeight },
    );
    const positions = definition.place(sizes, { width: host.clientWidth });
    rows.forEach((row, index) => {
      const at = positions[index] ?? { x: 0, y: 0 };
      row.style.setProperty('transform', `translate(${at.x}px, ${at.y}px)`);
    });
    host.style.setProperty(
      'height',
      `${Math.max(0, ...positions.map((at, index) => at.y + (sizes[index]?.height ?? 0)))}px`,
    );
  } catch (error) {
    console.error(
      'WarDataView: custom layout failed, falling back to list',
      error,
    );
    self.setLayout('list', 'api');
  }
}
/** Executes getFieldValue for WarDataView. */
export function getFieldValue(
  host: DataViewHost,
  item: WarDataViewItem,
  field: string,
): unknown {
  const source: unknown =
    (host.fieldMap as Record<string, unknown> | undefined)?.[field] ?? field;
  try {
    if (typeof source === 'function')
      return (source as (item: WarDataViewItem) => unknown)(item);
    let value: unknown = item;
    for (const part of toText(source).split('.')) {
      if (value === null || value === undefined) return undefined;
      value = (value as Record<string, unknown>)[part];
    }
    return value;
  } catch {
    if (dev())
      console.warn(`WarDataView: fieldMap accessor for "${field}" threw`);
    return undefined;
  }
}
/** Executes highlightOptions for WarDataView. */
export function highlightOptions(
  host: DataViewHost,
): Required<WarDataViewHighlight> & { on: boolean } {
  const option = host.highlight;
  const given = typeof option === 'object' ? option : {};
  return {
    on: Boolean(option),
    fields: given.fields ?? ['title', 'subtitle', 'description'],
    caseSensitive: given.caseSensitive ?? false,
    ignoreDiacritics: given.ignoreDiacritics ?? true,
    className: given.className ?? '',
  };
}
/** Folds text for matching and maps folded offsets back to the original. */
function foldHighlightText(
  host: DataViewHost,
  options: ReturnType<DataViewHost['highlightOptions']>,
  value: string,
): { text: string; origin: number[] } {
  let out = '';
  const origin: number[] = [];
  let at = 0;
  for (const char of value) {
    let piece = char;
    if (host.searchSensitivity && F.foldSearch)
      piece = F.foldSearch(host as never, char);
    else if (options.ignoreDiacritics)
      piece = piece.normalize('NFD').replace(/\p{M}/gu, '');
    if (!host.searchSensitivity && !options.caseSensitive)
      piece = piece.toLowerCase();
    for (let i = 0; i < piece.length; i++) origin.push(at);
    out += piece;
    at += char.length;
  }
  origin.push(at);
  return { text: out, origin };
}

/** Finds every term occurrence as [start, end] ranges in the original text. */
function findHighlightRanges(
  fold: (value: string) => { text: string; origin: number[] },
  text: string,
  terms: string[],
): [number, number][] {
  const folded = fold(text);
  const ranges: [number, number][] = [];
  for (const term of terms) {
    const needle = fold(term).text;
    if (!needle) continue;
    for (
      let from = folded.text.indexOf(needle);
      from !== -1;
      from = folded.text.indexOf(needle, from + needle.length)
    )
      ranges.push([folded.origin[from]!, folded.origin[from + needle.length]!]);
  }
  return ranges;
}

/** Sorts ranges and merges the overlapping ones. */
function mergeHighlightRanges(ranges: [number, number][]): [number, number][] {
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const range of ranges) {
    const last = merged.at(-1);
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([...range]);
  }
  return merged;
}

/** Executes highlightText for WarDataView. */
export function highlightText(
  host: DataViewHost,
  text: string,
  query: string = host.searchText,
): WarDataViewTemplateResult {
  const options = host.highlightOptions();
  const terms = query.split(/\s+/).filter(Boolean);
  if (!terms.length || !text) return html`${text}`;
  const fold = (value: string) => foldHighlightText(host, options, value);
  const ranges = findHighlightRanges(fold, text, terms);
  if (!ranges.length) return html`${text}`;
  const merged = mergeHighlightRanges(ranges);
  const parts: WarDataViewTemplateResult[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) parts.push(html`${text.slice(cursor, start)}`);
    parts.push(
      html`<mark class=${options.className}>${text.slice(start, end)}</mark>`,
    );
    cursor = end;
  }
  if (cursor < text.length) parts.push(html`${text.slice(cursor)}`);
  return html`${parts}`;
}
/** Executes highlighted for WarDataView. */
export function highlighted(
  host: DataViewHost,
  item: WarDataViewItem,
  field: string,
  value: unknown,
): WarDataViewTemplateResult {
  const options = host.highlightOptions();
  const text = display(value);
  if (host.highlightMatches && host.searchText.trim()) {
    const ranges = host.getMatchRanges(item, field);
    if (ranges.length) {
      const parts: WarDataViewTemplateResult[] = [];
      let cursor = 0;
      for (const [start, end] of ranges) {
        if (start > cursor) parts.push(html`${text.slice(cursor, start)}`);
        parts.push(html`<mark>${text.slice(start, end)}</mark>`);
        cursor = end;
      }
      parts.push(html`${text.slice(cursor)}`);
      return html`${parts}`;
    }
  }
  return options.on && host.searchText.trim() && options.fields.includes(field)
    ? host.highlightText(text)
    : html`${text}`;
}
