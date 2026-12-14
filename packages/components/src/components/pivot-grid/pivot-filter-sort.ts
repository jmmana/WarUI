import type { PivotAxisNode } from './pivot-engine.js';

export type WarPivotGridSortOrder = 'asc' | 'desc' | 'none';

/** What a custom comparator sees of a member. */
export interface WarPivotGridMemberDescriptor {
  key: string;
  label: string;
  level: string;
  attributes: Readonly<Record<string, unknown>>;
}

export interface WarPivotGridSortConfig {
  order?: WarPivotGridSortOrder;
  mode?: 'label' | 'value' | 'custom' | 'comparator';
  /** Value id or field of the measure that drives a value sort. */
  measure?: string;
  /** Column member keys: sort by that column's measure instead of the total. */
  columnPath?: readonly string[];
  comparator?: (
    a: WarPivotGridMemberDescriptor,
    b: WarPivotGridMemberDescriptor,
  ) => number;
  customOrder?: readonly string[];
  unlistedMembersPosition?: 'first' | 'last';
  tieBreaker?: 'label' | 'dataOrder';
}

export type WarPivotGridLabelOperator =
  | 'contains'
  | 'notContains'
  | 'beginsWith'
  | 'notBeginsWith'
  | 'endsWith'
  | 'notEndsWith'
  | 'equals'
  | 'notEquals'
  | 'between'
  | 'notBetween'
  | 'greaterThan'
  | 'lessThan';

export type WarPivotGridValueOperator =
  | 'equals'
  | 'notEquals'
  | 'greaterThan'
  | 'greaterOrEqual'
  | 'lessThan'
  | 'lessOrEqual'
  | 'between'
  | 'notBetween';

export type WarPivotGridPeriodUnit =
  'day' | 'week' | 'month' | 'quarter' | 'year';

export type WarPivotGridFilter =
  | {
      type: 'members';
      include?: readonly unknown[];
      exclude?: readonly unknown[];
    }
  | {
      type: 'label';
      operator: WarPivotGridLabelOperator;
      value: string;
      valueTo?: string;
      caseSensitive?: boolean;
      inclusive?: boolean;
      numericCollation?: boolean;
    }
  | {
      type: 'value';
      measure?: string;
      operator: WarPivotGridValueOperator;
      value: number;
      valueTo?: number;
      nullsPass?: boolean;
      usePrecision?: boolean;
    }
  | {
      type: 'topN';
      direction?: 'top' | 'bottom';
      count: number;
      measure?: string;
      tiePolicy?: 'strict' | 'includeTies';
      autoSort?: boolean;
      scope?: 'perParent' | 'global';
    }
  | {
      type: 'topPercent';
      direction?: 'top' | 'bottom';
      percent: number;
      measure?: string;
      rounding?: 'round' | 'floor' | 'ceil';
      minCount?: number;
      scope?: 'perParent' | 'global';
    }
  | {
      type: 'topSum';
      direction?: 'top' | 'bottom';
      threshold: number;
      thresholdKind?: 'absolute' | 'percentOfTotal';
      measure?: string;
      includeCrossingMember?: boolean;
      negativeValues?: 'exclude' | 'include';
      scope?: 'perParent' | 'global';
    }
  | {
      type: 'date';
      operator?: 'between' | 'before' | 'after' | 'equals' | 'relative';
      from?: Date | string;
      to?: Date | string;
      relative?: {
        unit: WarPivotGridPeriodUnit;
        direction: 'last' | 'next' | 'this';
        count?: number;
        includeCurrent?: boolean;
      };
      referenceDate?: Date | string;
      timeZone?: string;
      fiscalYearStartMonth?: number;
      weekStartDay?: number;
    };

export type PivotFilterKind = WarPivotGridFilter['type'];

/** Filters that look at member aggregates. */
export const AGGREGATE_FILTERS: readonly PivotFilterKind[] = [
  'value',
  'topN',
  'topPercent',
  'topSum',
];
export const isAggregateFilter = (f: WarPivotGridFilter): boolean =>
  AGGREGATE_FILTERS.includes(f.type);

/** An error message when the filter is malformed. */
export function validateFilter(f: unknown): string | undefined {
  if (!f || typeof f !== 'object') return 'a filter must be an object';
  const x = f as Record<string, unknown>;
  switch (x['type']) {
    case 'members':
      return undefined;
    case 'label':
      return typeof x['operator'] === 'string' && typeof x['value'] === 'string'
        ? undefined
        : 'a label filter needs an operator and a value';
    case 'value':
      return typeof x['operator'] === 'string' && typeof x['value'] === 'number'
        ? undefined
        : 'a value filter needs an operator and a numeric value';
    case 'topN':
      return typeof x['count'] === 'number' && x['count'] >= 0
        ? undefined
        : 'topN needs a non-negative count';
    case 'topPercent':
      return typeof x['percent'] === 'number' &&
        x['percent'] > 0 &&
        x['percent'] <= 100
        ? undefined
        : 'percent must be in the range (0, 100]';
    case 'topSum':
      return typeof x['threshold'] === 'number'
        ? undefined
        : 'topSum needs a numeric threshold';
    case 'date':
      return undefined;
    default:
      return `unknown filter type "${String(x['type'])}"`;
  }
}

// ------------------------------------------------------------------ labels

export function labelMatches(
  f: Extract<WarPivotGridFilter, { type: 'label' }>,
  label: string | null,
  locale?: string,
): boolean {
  const text = label ?? '';
  const empty = label === null || label === '';
  const sens = f.caseSensitive ? 'variant' : 'accent';
  const collator = new Intl.Collator(locale, {
    sensitivity: sens,
    numeric: !!f.numericCollation,
  });
  const fold = (s: string) =>
    f.caseSensitive ? s : s.toLocaleLowerCase(locale);
  const a = fold(text);
  const v = fold(f.value);
  switch (f.operator) {
    case 'contains':
      return a.includes(v);
    case 'notContains':
      return !a.includes(v);
    case 'beginsWith':
      return a.startsWith(v);
    case 'notBeginsWith':
      return !a.startsWith(v);
    case 'endsWith':
      return a.endsWith(v);
    case 'notEndsWith':
      return !a.endsWith(v);
    case 'equals':
      return collator.compare(text, f.value) === 0;
    case 'notEquals':
      return collator.compare(text, f.value) !== 0;
    case 'greaterThan':
      return !empty && collator.compare(text, f.value) > 0;
    case 'lessThan':
      return !empty && collator.compare(text, f.value) < 0;
    case 'between':
    case 'notBetween': {
      let lo = f.value;
      let hi = f.valueTo ?? f.value;
      if (collator.compare(lo, hi) > 0) [lo, hi] = [hi, lo];
      const c1 = collator.compare(text, lo);
      const c2 = collator.compare(text, hi);
      const inc = f.inclusive !== false;
      const inside = inc ? c1 >= 0 && c2 <= 0 : c1 > 0 && c2 < 0;
      if (f.operator === 'between') return !empty && inside;
      return !empty && !inside;
    }
  }
}

/** True when a range filter has its bounds the wrong way round. */
export const boundsSwapped = (
  f: Extract<WarPivotGridFilter, { type: 'label' }>,
  locale?: string,
): boolean =>
  (f.operator === 'between' || f.operator === 'notBetween') &&
  f.valueTo !== undefined &&
  new Intl.Collator(locale, { numeric: !!f.numericCollation }).compare(
    f.value,
    f.valueTo,
  ) > 0;

// ------------------------------------------------------------------- values

export function valueMatches(
  f: Extract<WarPivotGridFilter, { type: 'value' }>,
  v: unknown,
  decimals?: number,
): boolean {
  if (typeof v !== 'number' || Number.isNaN(v)) {
    const passes =
      f.nullsPass ??
      (f.operator === 'notBetween' || f.operator === 'notEquals');
    return passes;
  }
  const r =
    f.usePrecision && decimals !== undefined ? Number(v.toFixed(decimals)) : v;
  const a = f.value;
  const b = f.valueTo ?? f.value;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  switch (f.operator) {
    case 'equals':
      return r === a;
    case 'notEquals':
      return r !== a;
    case 'greaterThan':
      return r > a;
    case 'greaterOrEqual':
      return r >= a;
    case 'lessThan':
      return r < a;
    case 'lessOrEqual':
      return r <= a;
    case 'between':
      return r >= lo && r <= hi;
    case 'notBetween':
      return r < lo || r > hi;
  }
}

export interface PivotCandidate {
  path: readonly string[];
  label: string;
  value: number | null;
}

const byRank =
  (direction: 'top' | 'bottom') => (a: PivotCandidate, b: PivotCandidate) => {
    const d = (a.value as number) - (b.value as number);
    if (d !== 0) return direction === 'top' ? -d : d;
    return a.label < b.label ? -1 : a.label > b.label ? 1 : 0;
  };

/** The members that survive a top/bottom filter among `group`. */
export function pickRanked(
  f: Extract<WarPivotGridFilter, { type: 'topN' | 'topPercent' | 'topSum' }>,
  group: readonly PivotCandidate[],
): PivotCandidate[] {
  const direction = f.direction ?? 'top';
  const eligible = group.filter(
    (c) => typeof c.value === 'number' && !Number.isNaN(c.value),
  );
  if (f.type === 'topSum') {
    const negatives = f.negativeValues ?? 'exclude';
    const pool = eligible.filter(
      (c) => negatives === 'include' || (c.value as number) >= 0,
    );
    const sorted = [...pool].sort(byRank(direction));
    const total = pool.reduce((a, c) => a + (c.value as number), 0);
    const limit =
      f.thresholdKind === 'percentOfTotal'
        ? (f.threshold / 100) * total
        : f.threshold;
    const out: PivotCandidate[] = [];
    let cum = 0;
    for (const c of sorted) {
      const next = cum + (c.value as number);
      if (f.includeCrossingMember !== false) {
        if (cum >= limit && out.length) break;
        out.push(c);
        cum = next;
      } else {
        if (next > limit) break;
        out.push(c);
        cum = next;
      }
    }
    return out;
  }
  let count: number;
  if (f.type === 'topN') count = Math.floor(f.count);
  else {
    const round = f.rounding ?? 'round';
    const exact = (f.percent / 100) * eligible.length;
    count = Math[round](exact);
    count = Math.max(count, f.minCount ?? 0);
  }
  const sorted = [...eligible].sort(byRank(direction));
  if (f.type === 'topN' && f.tiePolicy === 'includeTies' && count > 0) {
    const cut = sorted[Math.min(count, sorted.length) - 1];
    return sorted.filter((c) =>
      direction === 'top'
        ? (c.value as number) >= (cut?.value as number)
        : (c.value as number) <= (cut?.value as number),
    );
  }
  return sorted.slice(0, count);
}

// -------------------------------------------------------------------- dates

const DAY = 86_400_000;

function dayOf(d: Date, timeZone?: string): number {
  if (!timeZone) return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d);
  const n = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return Date.UTC(n('year'), n('month') - 1, n('day'));
}

const asDate = (v: Date | string | undefined): Date | undefined =>
  v === undefined ? undefined : v instanceof Date ? v : new Date(v);

/** First and last calendar day (UTC midnight ms) of the period `shift` away. */
export function periodRange(
  day: number,
  unit: WarPivotGridPeriodUnit,
  shift: number,
  fiscalStart = 1,
  weekStart = 0,
): [number, number] {
  const d = new Date(day);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  switch (unit) {
    case 'day':
      return [day + shift * DAY, day + shift * DAY];
    case 'week': {
      const dow = (d.getUTCDay() - weekStart + 7) % 7;
      const start = day - dow * DAY + shift * 7 * DAY;
      return [start, start + 6 * DAY];
    }
    case 'month': {
      const s = Date.UTC(y, m + shift, 1);
      return [s, Date.UTC(y, m + shift + 1, 0)];
    }
    case 'quarter': {
      const fy = fiscalStart - 1;
      const offset = (m - fy + 12) % 12;
      const qStart = m - (offset % 3) + shift * 3;
      return [Date.UTC(y, qStart, 1), Date.UTC(y, qStart + 3, 0)];
    }
    case 'year': {
      const fy = fiscalStart - 1;
      const startYear = m >= fy ? y : y - 1;
      return [
        Date.UTC(startYear + shift, fy, 1),
        Date.UTC(startYear + shift + 1, fy, 0),
      ];
    }
  }
}

export function dateMatches(
  f: Extract<WarPivotGridFilter, { type: 'date' }>,
  value: unknown,
  now: Date = new Date(),
): boolean {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) return false;
  const d = dayOf(value, f.timeZone);
  const op = f.operator ?? (f.relative ? 'relative' : 'between');
  if (op === 'relative' && f.relative) {
    const ref = dayOf(asDate(f.referenceDate) ?? now, f.timeZone);
    const { unit, direction } = f.relative;
    const n = Math.max(1, f.relative.count ?? 1);
    const fy = f.fiscalYearStartMonth ?? 1;
    const ws = f.weekStartDay ?? 0;
    const cur = periodRange(ref, unit, 0, fy, ws);
    if (direction === 'this') return d >= cur[0] && d <= cur[1];
    if (direction === 'last') {
      const first = periodRange(ref, unit, -n, fy, ws)[0];
      const last = f.relative.includeCurrent
        ? cur[1]
        : periodRange(ref, unit, -1, fy, ws)[1];
      return d >= first && d <= last;
    }
    const first = f.relative.includeCurrent
      ? cur[0]
      : periodRange(ref, unit, 1, fy, ws)[0];
    const last = periodRange(ref, unit, n, fy, ws)[1];
    return d >= first && d <= last;
  }
  const from = asDate(f.from);
  const to = asDate(f.to);
  const lo = from ? dayOf(from, f.timeZone) : undefined;
  const hi = to ? dayOf(to, f.timeZone) : undefined;
  if (op === 'before') return hi !== undefined && d < hi;
  if (op === 'after') return lo !== undefined && d > lo;
  if (op === 'equals') return lo !== undefined && d === lo;
  return (lo === undefined || d >= lo) && (hi === undefined || d <= hi);
}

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

/** Orders `nodes` (a copy) by the sort config. */
export function sortNodes(
  nodes: readonly PivotAxisNode[],
  cfg: WarPivotGridSortConfig,
  ctx: SortContext,
): PivotAxisNode[] {
  const collator = new Intl.Collator(ctx.locale, { numeric: true });
  const dir = cfg.order === 'desc' ? -1 : 1;
  const list = [...nodes];
  let mode = cfg.mode ?? (cfg.measure ? 'value' : 'label');
  if (cfg.comparator && cfg.customOrder?.length) {
    ctx.warn('both comparator and customOrder are set; the comparator wins');
    mode = 'comparator';
  } else if (cfg.comparator) mode = 'comparator';
  else if (cfg.customOrder?.length && mode === 'label') mode = 'custom';
  const tie =
    cfg.tieBreaker === 'dataOrder'
      ? (a: PivotAxisNode, b: PivotAxisNode) =>
          ctx.firstIndex(a) - ctx.firstIndex(b)
      : (a: PivotAxisNode, b: PivotAxisNode) =>
          collator.compare(a.label, b.label);
  if (cfg.order === 'none' && mode === 'label')
    return list.sort((a, b) => ctx.firstIndex(a) - ctx.firstIndex(b));
  const byLabel = (a: PivotAxisNode, b: PivotAxisNode) =>
    collator.compare(a.label, b.label) * dir;
  let failed = false;
  let compare: (a: PivotAxisNode, b: PivotAxisNode) => number = byLabel;
  if (mode === 'value')
    compare = (a, b) => {
      const x = ctx.measure(a);
      const y = ctx.measure(b);
      const nx = typeof x !== 'number' || Number.isNaN(x);
      const ny = typeof y !== 'number' || Number.isNaN(y);
      if (nx || ny) return nx === ny ? tie(a, b) : nx ? 1 : -1;
      const d = (x - y) * dir;
      return d !== 0 ? d : tie(a, b);
    };
  else if (mode === 'custom') {
    const order = (cfg.customOrder ?? []).map(String);
    const first = cfg.unlistedMembersPosition === 'first';
    compare = (a, b) => {
      const ia = order.indexOf(a.key);
      const ib = order.indexOf(b.key);
      if (ia >= 0 && ib >= 0) return (ia - ib) * dir;
      if (ia >= 0) return first ? 1 : -1;
      if (ib >= 0) return first ? -1 : 1;
      return byLabel(a, b);
    };
  } else if (mode === 'comparator' && cfg.comparator) {
    const user = cfg.comparator;
    compare = (a, b) => {
      if (failed) return byLabel(a, b);
      try {
        return user(descriptor(a), descriptor(b)) * dir;
      } catch (error) {
        failed = true;
        ctx.onError(error);
        return byLabel(a, b);
      }
    };
  }
  const nullsLast = (a: PivotAxisNode, b: PivotAxisNode) => {
    const ba = isBlank(a);
    const bb = isBlank(b);
    if (ba || bb) return ba === bb ? 0 : ba ? 1 : -1;
    return compare(a, b);
  };
  const out = list.sort(nullsLast);
  if (failed) {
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
