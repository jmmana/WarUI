import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { expandedSet } from './groupexpand.js';
import { storeOf, type LazyHost } from './grouplazysource-headers.js';
import { serverRows } from './groupserver-export.js';
import type {
  WarDataViewGroupInfo,
  WarDataViewGroupOptions,
} from './grouping.js';
import type { WarDataViewItem } from './types.js';

type Key = string | number;

export interface WarDataViewGroupExportOptions {
  format: 'json' | 'csv';
  /** Include items of collapsed groups. Default true. */
  includeCollapsed?: boolean;
  includeAggregates?: boolean;
  /** Prefix group labels with two spaces per level in CSV. */
  indentGroups?: boolean;
  /** Prepend a UTF-8 byte order mark to CSV. */
  bom?: boolean;
  /** Also export raw group keys next to labels. */
  includeKeys?: boolean;
}

export interface WarDataViewViewState {
  v: 1;
  groupBy: string[];
  sort: { field: string; direction: 'asc' | 'desc' }[];
  collapsedGroups: string[];
  expandedGroups: string[];
  search: string;
  facets: Record<string, unknown>;
}

export interface ExportHost extends HTMLElement {
  groupBy?: unknown;
  sortDescriptors: { field: string; direction: 'asc' | 'desc' }[];
  collapsedGroups: string[];
  searchText: string;
  facetState: Record<string, unknown>;
  groupOptions?: WarDataViewGroupOptions;
  getGroups(): WarDataViewGroupInfo[];
  getItemByKey(key: Key): WarDataViewItem | undefined;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

/** Neutralises spreadsheet formulas and escapes per RFC 4180. */
export function csvCell(value: unknown): string {
  let text =
    value == null
      ? ''
      : typeof value === 'object'
        ? JSON.stringify(value)
        : typeof value === 'string'
          ? value
          : JSON.stringify(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function describe(host: ExportHost, options: WarDataViewGroupExportOptions) {
  const groups = host.getGroups();
  const open = (g: WarDataViewGroupInfo): boolean =>
    !dataViewFeatures.isGroupCollapsed?.(host, g);
  const hiddenBy = new Set<string>();
  const rows: {
    group: WarDataViewGroupInfo;
    items: WarDataViewItem[];
    collapsed: boolean;
  }[] = [];
  for (const group of groups) {
    if (
      group.parentKey &&
      hiddenBy.has(group.parentKey) &&
      options.includeCollapsed === false
    ) {
      hiddenBy.add(group.key);
      continue;
    }
    const isCollapsed = !open(group);
    if (isCollapsed) hiddenBy.add(group.key);
    const leaf = !groups.some((g) => g.parentKey === group.key);
    const items =
      leaf && !(isCollapsed && options.includeCollapsed === false)
        ? (group.keys ?? []).map((k) => host.getItemByKey(k)!).filter(Boolean)
        : [];
    rows.push({ group, items, collapsed: isCollapsed });
  }
  return rows;
}

/** Writes the groups of the list in the asked format. */
function formatGroupedExport(
  host: ExportHost,
  options: WarDataViewGroupExportOptions,
): string {
  const lazy = host as unknown as LazyHost;
  // Server groups export what has been loaded.
  const rows = lazy.groupDataSource
    ? serverRows(storeOf(lazy).roots, storeOf(lazy).open, options)
    : describe(host, options);
  return formatGroupExport(rows, options);
}

/** One group of an export, with the items written under it. */
export type ExportRow = ReturnType<typeof describe>[number];

/** Writes export rows in the asked format. */
function formatGroupExport(rows: ExportRow[], options: WarDataViewGroupExportOptions): string {
  const withAggregates = options.includeAggregates !== false;
  if (options.format === 'json') {
    const nodes = new Map<string, Record<string, unknown>>();
    const roots: Record<string, unknown>[] = [];
    for (const { group, items } of rows) {
      const node: Record<string, unknown> = {
        key: group.key,
        label: group.label,
        level: group.level,
        count: group.count,
        ...(withAggregates && group.aggregates
          ? { aggregates: group.aggregates }
          : {}),
        ...(items.length ? { items } : {}),
        children: [],
      };
      nodes.set(group.key, node);
      const parent = group.parentKey ? nodes.get(group.parentKey) : undefined;
      if (parent) (parent.children as unknown[]).push(node);
      else roots.push(node);
    }
    return JSON.stringify({ groups: roots }, null, 2);
  }
  const fields = [
    ...new Set(
      rows.flatMap(({ items }) =>
        items.flatMap((item) =>
          Object.keys(item).filter(
            (k) => typeof item[k] !== 'object' || item[k] === null,
          ),
        ),
      ),
    ),
  ];
  const aggIds = withAggregates
    ? [
        ...new Set(
          rows.flatMap(({ group }) => Object.keys(group.aggregates ?? {})),
        ),
      ]
    : [];
  return computeHead(options, aggIds, fields, rows);
}

/** Computes head for exportGroupedView. */
function computeHead(options: WarDataViewGroupExportOptions, aggIds: string[], fields: string[], rows: { group: WarDataViewGroupInfo; items: WarDataViewItem[]; collapsed: boolean; }[]) {
  const head = [
    'level',
    'type',
    'label',
    ...(options.includeKeys ? ['key'] : []),
    'count',
    ...aggIds,
    ...fields,
  ];
  const lines = [head.map(csvCell).join(',')];
  for (const { group, items } of rows) {
    const label = `${options.indentGroups ? '  '.repeat(group.level) : ''}${group.label}`;
    lines.push(
      [
        group.level,
        'group',
        label,
        ...(options.includeKeys ? [group.key] : []),
        group.count,
        ...aggIds.map((id) => group.aggregates?.[id]),
        ...fields.map(() => ''),
      ]
        .map(csvCell)
        .join(',')
    );
    for (const item of items)
      lines.push(
        [
          group.level + 1,
          'item',
          '',
          ...(options.includeKeys ? [''] : []),
          '',
          ...aggIds.map(() => ''),
          ...fields.map((f) => item[f]),
        ]
          .map(csvCell)
          .join(',')
      );
  }
  return `${options.bom ? '﻿' : ''}${lines.join('\r\n')}`;
}

export function getViewState(host: ExportHost): WarDataViewViewState {
  const by = host.groupBy;
  return {
    v: 1,
    groupBy: (Array.isArray(by) ? by : by ? [by] : []).filter(
      (s): s is string => typeof s === 'string',
    ),
    sort: host.sortDescriptors.map(({ field, direction }) => ({
      field,
      direction,
    })),
    collapsedGroups: [...host.collapsedGroups],
    expandedGroups: [...expandedSet(host)],
    search: host.searchText,
    facets: { ...host.facetState },
  };
}

/** Applies a saved grouping, sorting, expansion, search and facets. */
export function setViewState(
  host: ExportHost,
  state: WarDataViewViewState,
): void {
  // A state cannot hold a key function: an empty one leaves a custom grouping alone.
  const custom = [host.groupBy].flat().some((spec) => typeof spec === 'function');
  if (state.groupBy.length || !custom)
    host.groupBy = state.groupBy.length ? state.groupBy : undefined;
  host.sortDescriptors = state.sort.map((s) => ({ ...s }));
  host.collapsedGroups = [...state.collapsedGroups];
  const open = expandedSet(host);
  open.clear();
  for (const key of state.expandedGroups) open.add(key);
  host.searchText = state.search;
  host.facetState = { ...state.facets };
  host.emit('view-state-change', getViewState(host));
  host.requestUpdate();
}

registerDataViewFeatures({
  exportGroupedView: formatGroupedExport,
  getViewState,
  setViewState,
  csvCell,
});

export { formatGroupExport };
export { formatGroupedExport as exportGroupedView };
