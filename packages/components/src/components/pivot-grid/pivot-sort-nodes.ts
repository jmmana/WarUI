import type { PivotAxisNode } from './pivot-engine.js';
import type { WarPivotGridMemberDescriptor, WarPivotGridSortConfig } from './pivot-filter-types.js';

// -------------------------------------------------------------------- sorts

export interface SortContext {
  locale?: string;
  /** The measure of a member for value sorts. */
  measure: (node: PivotAxisNode) => unknown;
  /** Position of the member's first appearance in the data. */
  firstIndex: (node: PivotAxisNode) => number;
  onError: (error: unknown) => void;
  warn: (message: string) => void;
}


const isBlank = (n: PivotAxisNode) => !!n.blank || n.label === '';


const descriptor = (n: PivotAxisNode): WarPivotGridMemberDescriptor => ({
  key: n.key,
  label: n.label,
  level: n.level,
  attributes: { depth: n.depth, path: n.path },
});


type NodeCompare = (a: PivotAxisNode, b: PivotAxisNode) => number;

/** Resolves the effective sort mode, warning when settings conflict. */
function resolveSortMode(cfg: WarPivotGridSortConfig, ctx: SortContext) {
  let mode = cfg.mode ?? (cfg.measure ? 'value' : 'label');
  if (cfg.comparator && cfg.customOrder?.length) {
    ctx.warn('both comparator and customOrder are set; the comparator wins');
    mode = 'comparator';
  } else if (cfg.comparator) mode = 'comparator';
  else if (cfg.customOrder?.length && mode === 'label') mode = 'custom';
  return mode;
}

/** Compares by measure; missing measures go last, ties by `tie`. */
function compareByValue(
  ctx: SortContext,
  dir: number,
  tie: NodeCompare,
): NodeCompare {
  return (a, b) => {
    const x = ctx.measure(a);
    const y = ctx.measure(b);
    const nx = typeof x !== 'number' || Number.isNaN(x);
    const ny = typeof y !== 'number' || Number.isNaN(y);
    if (nx || ny) return nx === ny ? tie(a, b) : nx ? 1 : -1;
    const d = (x - y) * dir;
    return d !== 0 ? d : tie(a, b);
  };
}

/** Compares by a custom member order; unlisted members go first or last. */
function compareByCustomOrder(
  cfg: WarPivotGridSortConfig,
  dir: number,
  byLabel: NodeCompare,
): NodeCompare {
  const order = (cfg.customOrder ?? []).map(String);
  const first = cfg.unlistedMembersPosition === 'first';
  return (a, b) => {
    const ia = order.indexOf(a.key);
    const ib = order.indexOf(b.key);
    if (ia >= 0 && ib >= 0) return (ia - ib) * dir;
    if (ia >= 0) return first ? 1 : -1;
    if (ib >= 0) return first ? -1 : 1;
    return byLabel(a, b);
  };
}

/** Compares with the user comparator; falls back to labels once it throws. */
function compareByUser(
  user: NonNullable<WarPivotGridSortConfig['comparator']>,
  ctx: SortContext,
  dir: number,
  byLabel: NodeCompare,
  state: { failed: boolean },
): NodeCompare {
  return (a, b) => {
    if (state.failed) return byLabel(a, b);
    try {
      return user(descriptor(a), descriptor(b)) * dir;
    } catch (error) {
      state.failed = true;
      ctx.onError(error);
      return byLabel(a, b);
    }
  };
}

/** Orders `nodes` (a copy) by the sort config. */
export function sortNodes(
  nodes: readonly PivotAxisNode[],
  cfg: WarPivotGridSortConfig,
  ctx: SortContext,
): PivotAxisNode[] {
  const collator = new Intl.Collator(ctx.locale, { numeric: true });
  const dir = cfg.order === 'desc' ? -1 : 1;
  const list = [...nodes];
  const mode = resolveSortMode(cfg, ctx);
  const tie: NodeCompare =
    cfg.tieBreaker === 'dataOrder'
      ? (a, b) => ctx.firstIndex(a) - ctx.firstIndex(b)
      : (a, b) => collator.compare(a.label, b.label);
  if (cfg.order === 'none' && mode === 'label')
    return list.sort((a, b) => ctx.firstIndex(a) - ctx.firstIndex(b));
  const byLabel: NodeCompare = (a, b) =>
    collator.compare(a.label, b.label) * dir;
  const state = { failed: false };
  let compare: NodeCompare = byLabel;
  if (mode === 'value') compare = compareByValue(ctx, dir, tie);
  else if (mode === 'custom') compare = compareByCustomOrder(cfg, dir, byLabel);
  else if (mode === 'comparator' && cfg.comparator)
    compare = compareByUser(cfg.comparator, ctx, dir, byLabel, state);
  const nullsLast: NodeCompare = (a, b) => {
    const ba = isBlank(a);
    const bb = isBlank(b);
    if (ba || bb) return ba === bb ? 0 : ba ? 1 : -1;
    return compare(a, b);
  };
  const out = list.sort(nullsLast);
  if (state.failed) {
    compare = byLabel;
    return [...nodes].sort(nullsLast);
  }
  return out;
}

/** A stable text for a member value. */
export const memberText = (v: unknown): string => {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return v.toISOString();
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint')
    return v.toString();
  return JSON.stringify(v);
};
