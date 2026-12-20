import type { DataViewHost } from './data-view-host.js';
import { key } from './data-view-masonry-strip-index.js';
import type {
  WarDataViewBreakpointOverrides,
  WarDataViewRowColumn,
  WarDataViewItem,
  WarDataViewItemTemplate,
  WarDataViewTemplateContext,
  WarDataViewTemplateResult,
  WarDataViewFormatHelpers,
  WarDataViewStorageAdapter,
} from './types.js';
import { error } from './data-view-sort-data-state.js';
import { dev, display } from './data-view-constants.js';
import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { dataViewFeatures as F } from './features.js';

const NAMED_BREAKPOINTS: Record<string, number> = {
  xs: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

/** Merges the overrides of every breakpoint the width has reached. */
function resolveBreakpoints(
  host: DataViewHost,
  map: NonNullable<DataViewHost['breakpoints']>,
  width: number,
): { resolved: WarDataViewBreakpointOverrides; next: string | undefined } {
  const entries = Object.entries(map)
    .map(([key, value]) => [key, NAMED_BREAKPOINTS[key] ?? Number(key), value] as const)
    .filter(([, threshold]) => Number.isFinite(threshold))
    .sort((a, b) => a[1] - b[1]);
  const previousName = host.activeBreakpoint;
  const active = entries.filter(
    ([key, threshold]) => width >= threshold - (key === previousName ? 8 : 0),
  );
  const resolved: WarDataViewBreakpointOverrides = {};
  for (const [, , value] of active) Object.assign(resolved, value);
  return { resolved, next: active.at(-1)?.[0] };
}

/** Applies the resolved breakpoint overrides to the host. */
function applyBreakpointOverrides(host: DataViewHost, resolved: WarDataViewBreakpointOverrides): void {
  host.applyingBreakpoint = true;
  try {
    if (resolved.layout && !host.layoutOverridden) {
      if (
        !host.layoutModes.length ||
        host.layoutModes.includes(resolved.layout)
      )
        host.setLayout(resolved.layout);
      else
        console.warn(
          `WarDataView: breakpoint layout "${resolved.layout}" is not in layoutModes`,
        );
    }
  } finally {
    host.applyingBreakpoint = false;
  }
  if (resolved.columns !== undefined) host.gridColumns = resolved.columns;
  if (resolved.gap !== undefined) host.gap = resolved.gap;
  if (resolved.density !== undefined) host.density = resolved.density;
  if (resolved.mediaAspectRatio !== undefined)
    host.mediaAspectRatio = resolved.mediaAspectRatio;
}

/** Executes updateBreakpoints for WarDataView. */
export function updateBreakpoints(host: DataViewHost, force = false): void {
  const map = host.breakpoints;
  if (!map) return;
  const width =
    host.breakpointBasis === 'viewport'
      ? globalThis.innerWidth
      : host.getBoundingClientRect().width;
  if (!(width > 0) && !force) return;
  const { resolved, next } = resolveBreakpoints(host, map, width);
  const previous = host.activeBreakpoint;
  applyBreakpointOverrides(host, resolved);
  if (next === previous) return;
  host.activeBreakpoint = next;
  if (host.responsiveTemplates) {
    host.rowCache.clear();
    host.requestUpdate();
  }
  const detail = { previous, next, resolvedOptions: resolved };
  host.onBreakpointChange?.(detail);
  host.emit('breakpoint-change', detail);
}
/** Executes measureTable for WarDataView. */
export function measureTable(host: DataViewHost): void {
  if (host.tableReflow === 'none') return;
  const width = Math.round(host.getBoundingClientRect().width);
  if (width > 0 && width !== host.tableWidth) host.tableWidth = width;
}
/** Executes syncResponsiveObserver for WarDataView. */
export function syncResponsiveObserver(host: DataViewHost): void {
  host.responsiveObserver?.disconnect();
  host.responsiveObserver = undefined;
  if (
    (host.responsiveMode === 'none' &&
      !host.breakpoints &&
      host.tableReflow === 'none') ||
    typeof ResizeObserver === 'undefined'
  )
    return;
  host.responsiveObserver = new ResizeObserver(() =>
    requestAnimationFrame(() => {
      host.updateResponsiveColumns();
      host.updateBreakpoints();
      host.measureTable();
    }),
  );
  host.responsiveObserver.observe(host);
}
/** Executes isStacked for WarDataView. */
export function isStacked(host: DataViewHost): boolean {
  return (
    host.layout === 'table' &&
    host.tableReflow === 'stack' &&
    host.tableWidth > 0 &&
    host.tableWidth < host.reflowBelow
  );
}
/** Executes shownColumns for WarDataView. */
export function shownColumns(host: DataViewHost): WarDataViewRowColumn[] {
  const all = host.rowColumns;
  if (host.tableReflow === 'none' || !host.tableWidth) return all;
  const kept = all.filter(
    (column) => !column.hideBelow || host.tableWidth >= column.hideBelow,
  );
  if (kept.length || !all.length) return kept;
  return [[...all].sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99))[0]!];
}
/** Handles onHostScroll callback for WarDataView. */
export function onHostScroll(host: DataViewHost): void {
  const stuck = host.scrollTop > 0;
  host.toggleAttribute('data-stuck', stuck);
  if (host.virtual) host.requestUpdate();
}
/** Executes selectTemplate for WarDataView. */
export function selectTemplate(
  host: DataViewHost,
  item: WarDataViewItem,
  index: number,
): { key: string; template: WarDataViewItemTemplate } | undefined {
  if (!host.templateSelector) return undefined;
  let key: string | undefined | null;
  try {
    key = host.templateSelector(item, index, host.layout);
  } catch (error) {
    if (dev()) console.warn('WarDataView templateSelector threw', error);
  }
  const direct = key == null ? undefined : host.templates[key];
  if (direct) return { key: key!, template: direct };
  if (dev()) console.warn(`WarDataView: no template for key "${String(key)}"`);
  const fallback = host.fallbackTemplateKey;
  const template = fallback ? host.templates[fallback] : undefined;
  return fallback && template ? { key: fallback, template } : undefined;
}
/** Executes templateContext for WarDataView. */
export function templateContext(
  host: DataViewHost,
  item: WarDataViewItem,
  index: number,
): WarDataViewTemplateContext {
  const key = host.key(item, index);
  return {
    item,
    index,
    layout: host.layout,
    density: host.density,
    columns: host.gridColumns,
    selected: host.selectedKeys.includes(key),
    focused: host.focusedKey === key,
    group: host.groupBy
      ? display(
          (() => {
            const first = Array.isArray(host.groupBy)
              ? host.groupBy[0]
              : host.groupBy;
            return typeof first === 'function'
              ? Array.isArray(host.groupBy)
                ? undefined
                : first(item)
              : first
                ? item[first]
                : undefined;
          })() ?? 'Ungrouped',
        )
      : undefined,
    locale: host.locale,
    breakpoint: host.activeBreakpoint,
    actions: {
      select: () => host.selectItem(key),
      toggle: () => host.toggleSelection(key),
      remove: () => host.removeWithFocus(key),
    },
    format: host.formatHelpers(),
    html: (markup) => host.safeHtml(markup),
  };
}
/** Executes safeHtml for WarDataView. */
export function safeHtml(
  host: DataViewHost,
  markup: unknown,
): WarDataViewTemplateResult {
  const text = display(markup);
  if (host.allowUnsafeHtml && !host.sanitizer) {
    if (dev())
      console.warn('WarDataView: allowUnsafeHtml renders HTML unsanitized');
    return html`${unsafeHTML(text)}`;
  }
  const clean = host.sanitizer ?? F.sanitizeDataViewHtml;
  return clean ? html`${unsafeHTML(clean(text))}` : html`${text}`;
}
/** Executes formatHelpers for WarDataView. */
export function formatHelpers(host: DataViewHost): WarDataViewFormatHelpers {
  const locale = host.locale || undefined;
  return {
    date: (value, options) => {
      const date = value instanceof Date ? value : new Date(String(value));
      return Number.isNaN(date.getTime())
        ? ''
        : new Intl.DateTimeFormat(locale, options).format(date);
    },
    number: (value, options) => {
      const number = Number(value);
      return Number.isFinite(number)
        ? new Intl.NumberFormat(locale, options).format(number)
        : '';
    },
    plural: (count, forms) =>
      new Intl.PluralRules(locale).select(count) === 'one'
        ? forms.one
        : forms.other,
  };
}
/** Executes storage for WarDataView. */
export function storage(
  host: DataViewHost,
): WarDataViewStorageAdapter | undefined {
  try {
    return host.storageAdapter ?? globalThis.localStorage;
  } catch {
    return undefined;
  }
}
/** Executes storageName for WarDataView. */
export function storageName(host: DataViewHost): string {
  return `war-data-view:${host.persistKey}`;
}
/** Executes updateResponsiveColumns for WarDataView. */
export function updateResponsiveColumns(host: DataViewHost): void {
  if (host.responsiveMode === 'none') return;
  const width =
    host.responsiveMode === 'viewport'
      ? globalThis.innerWidth
      : host.getBoundingClientRect().width;
  if (!(width > 0)) return;
  if (Math.abs(width - host.lastResponsiveWidth) < 1) return;
  host.lastResponsiveWidth = width;
  const gap = Number.parseFloat(host.resolveGap(host.columnGap ?? host.gap));
  const next = host.computeColumns(width, Number.isFinite(gap) ? gap : 0);
  if (next === host.gridColumns) return;
  host.gridColumns = next;
  host.onColumnsChange?.(next);
  host.emit('columns-change', { columns: next });
}
/** Executes resetLayoutOverride for WarDataView. */
export function resetLayoutOverride(host: DataViewHost): void {
  host.layoutOverridden = false;
  host.updateBreakpoints(true);
}
