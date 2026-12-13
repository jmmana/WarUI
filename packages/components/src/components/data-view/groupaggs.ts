import { registerDataViewFeatures } from './features.js';
import type {
  WarDataViewGroupInfo,
  WarDataViewGroupOptions,
} from './grouping.js';
import type { WarDataViewItem } from './types.js';

export interface WarDataViewAggregateReducer {
  init(): unknown;
  reduce(accumulator: unknown, item: WarDataViewItem): unknown;
  /** Combines two accumulators, used to roll child groups up. */
  merge?(a: unknown, b: unknown): unknown;
  finish?(accumulator: unknown): unknown;
}

export interface WarDataViewGroupAggregate {
  id: string;
  /** Dot path of the numeric field; not needed for 'count'. */
  field?: string;
  fn:
    | 'sum'
    | 'avg'
    | 'min'
    | 'max'
    | 'count'
    | 'distinct'
    | WarDataViewAggregateReducer;
  label?: string;
  /** Intl number options (for example a currency) or a formatter. */
  format?:
    | Intl.NumberFormatOptions
    | ((value: unknown, group: WarDataViewGroupInfo) => string);
  /** Counts missing values as 0 instead of excluding them. */
  nullAsZero?: boolean;
}

export interface WarDataViewAggregatesChange {
  aggregates: Record<string, Record<string, unknown>>;
}

function pathValue(item: unknown, path: string | undefined): unknown {
  if (!path) return item;
  let current: unknown = item;
  for (const part of path.split('.')) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

/** Computes one aggregate from the leaf items of a group. */
export function aggregateOf(
  def: WarDataViewGroupAggregate,
  items: WarDataViewItem[],
): unknown {
  if (typeof def.fn === 'object') {
    let acc = def.fn.init();
    for (const item of items) acc = def.fn.reduce(acc, item);
    return def.fn.finish ? def.fn.finish(acc) : acc;
  }
  if (def.fn === 'count') return items.length;
  const values = items.map((item) => {
    const value = pathValue(item, def.field);
    return def.nullAsZero && (value == null || value === '') ? 0 : value;
  });
  if (def.fn === 'distinct')
    return new Set(values.filter((v) => v != null)).size;
  const numbers = values
    .filter((v) => v != null && v !== '' && !Number.isNaN(Number(v)))
    .map(Number);
  if (def.fn === 'sum') return numbers.reduce((a, b) => a + b, 0);
  if (!numbers.length) return null;
  if (def.fn === 'avg')
    return numbers.reduce((a, b) => a + b, 0) / numbers.length;
  return def.fn === 'min' ? Math.min(...numbers) : Math.max(...numbers);
}

export function formatAggregate(
  def: WarDataViewGroupAggregate,
  value: unknown,
  group: WarDataViewGroupInfo,
  locale?: string,
): string {
  if (typeof def.format === 'function') return def.format(value, group);
  if (typeof value === 'number')
    return new Intl.NumberFormat(locale, def.format).format(value);
  return value == null
    ? ''
    : typeof value === 'string'
      ? value
      : JSON.stringify(value);
}

interface AggNode extends WarDataViewGroupInfo {
  entries: [unknown, WarDataViewItem][];
  children: AggNode[];
  aggregates?: Record<string, unknown>;
  aggregateText?: string;
}

/** Fills `aggregates` and the display text on a tree before it is sorted. */
export function attachAggregates(
  nodes: AggNode[],
  options: WarDataViewGroupOptions,
): void {
  const defs = options.groupAggregates;
  if (!defs?.length) return;
  for (const node of nodes) {
    const items = node.entries.map(([, item]) => item);
    node.aggregates = {};
    for (const def of defs) node.aggregates[def.id] = aggregateOf(def, items);
    node.aggregateText = summaryText(node, options);
  }
}

export function summaryText(
  group: WarDataViewGroupInfo & { aggregates?: Record<string, unknown> },
  options: WarDataViewGroupOptions,
): string {
  return (options.groupAggregates ?? [])
    .map(
      (def) =>
        `${def.label ?? def.id}: ${formatAggregate(def, group.aggregates?.[def.id], group, options.locale)}`,
    )
    .join(' · ');
}

/** Text for the grand total over every top-level group's items. */
export function grandTotalText(
  items: WarDataViewItem[],
  options: WarDataViewGroupOptions,
): string {
  const group = {
    key: 'total',
    label: 'Total',
    level: -1,
    keyPath: [],
    count: items.length,
  };
  return (options.groupAggregates ?? [])
    .map(
      (def) =>
        `${def.label ?? def.id}: ${formatAggregate(def, aggregateOf(def, items), group, options.locale)}`,
    )
    .join(' · ');
}

registerDataViewFeatures({ attachAggregates, grandTotalText });
