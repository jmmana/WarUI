export const aggFns = ['count', 'sum', 'avg', 'min', 'max', 'countDistinct'] as const;
export type AggFn = (typeof aggFns)[number];
export type FieldKind = 'text' | 'number' | 'date' | 'datetime' | 'boolean';
export const dateBuckets = ['day', 'week', 'month', 'quarter', 'year'] as const;
export type DateBucket = (typeof dateBuckets)[number];

export interface GroupNode {
  readonly field: string;
  readonly dateBucket?: DateBucket;
}
export interface AggregateNode {
  readonly aggFn: AggFn;
  readonly field?: string;
  readonly aggAlias: string;
}
export interface GroupSpec {
  /** Documented evaluation order: filter, then group, then aggregate. */
  readonly order: 'filter-group-aggregate';
  readonly groupBy: readonly GroupNode[];
  readonly aggregates: readonly AggregateNode[];
}

/** Type-to-aggregate compatibility matrix. */
export const aggCompatibility: Record<AggFn, readonly FieldKind[]> = {
  count: ['text', 'number', 'date', 'datetime', 'boolean'],
  countDistinct: ['text', 'number', 'date', 'datetime', 'boolean'],
  sum: ['number'],
  avg: ['number'],
  min: ['number', 'date', 'datetime', 'text'],
  max: ['number', 'date', 'datetime', 'text'],
};

const aliasPattern = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;

export interface GroupIssue { readonly path: string; readonly message: string }

export function validateGroupSpec(
  spec: { groupBy?: readonly GroupNode[]; aggregates?: readonly AggregateNode[] },
  fields: Readonly<Record<string, FieldKind>>,
): { ok: boolean; issues: GroupIssue[]; spec?: GroupSpec } {
  const issues: GroupIssue[] = [];
  const groupBy = spec.groupBy ?? [];
  const aggregates = spec.aggregates ?? [];
  groupBy.forEach((g, i) => {
    const kind = fields[g.field];
    if (!kind) issues.push({ path: `/groupBy/${i}/field`, message: `unknown field "${g.field}"` });
    else if (g.dateBucket !== undefined) {
      if (!(dateBuckets as readonly string[]).includes(g.dateBucket))
        issues.push({ path: `/groupBy/${i}/dateBucket`, message: 'unknown bucket' });
      else if (kind !== 'date' && kind !== 'datetime')
        issues.push({ path: `/groupBy/${i}/dateBucket`, message: 'date bucket requires a date or datetime field' });
    }
  });
  const aliases = new Set<string>();
  aggregates.forEach((a, i) => {
    if (!aggFns.includes(a.aggFn)) issues.push({ path: `/aggregates/${i}/aggFn`, message: 'unknown aggregate function' });
    if (!aliasPattern.test(a.aggAlias))
      issues.push({ path: `/aggregates/${i}/aggAlias`, message: 'alias must match /^[A-Za-z_][A-Za-z0-9_]{0,63}$/' });
    else if (aliases.has(a.aggAlias)) issues.push({ path: `/aggregates/${i}/aggAlias`, message: `duplicate alias "${a.aggAlias}"` });
    aliases.add(a.aggAlias);
    if (a.field === undefined) {
      if (a.aggFn !== 'count') issues.push({ path: `/aggregates/${i}/field`, message: `${a.aggFn} requires a field` });
    } else {
      const kind = fields[a.field];
      if (!kind) issues.push({ path: `/aggregates/${i}/field`, message: `unknown field "${a.field}"` });
      else if (aggFns.includes(a.aggFn) && !aggCompatibility[a.aggFn].includes(kind))
        issues.push({ path: `/aggregates/${i}/aggFn`, message: `${a.aggFn} is not allowed on ${kind} field "${a.field}"` });
    }
  });
  return issues.length
    ? { ok: false, issues }
    : { ok: true, issues, spec: { order: 'filter-group-aggregate', groupBy, aggregates } };
}

/** Computes grouped rows in memory (reference evaluator). Null values form a dedicated null group. */
export function evaluateGroups<T extends Record<string, unknown>>(
  rows: readonly T[],
  spec: GroupSpec,
): Record<string, unknown>[] {
  const bucket = (v: unknown, b?: DateBucket): unknown => {
    if (v === null || v === undefined) return null;
    if (!b) return v;
    const d = new Date(v as string);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    if (b === 'year') return String(y);
    if (b === 'month') return `${y}-${m}`;
    if (b === 'quarter') return `${y}-Q${Math.floor(d.getUTCMonth() / 3) + 1}`;
    if (b === 'day') return d.toISOString().slice(0, 10);
    const monday = new Date(Date.UTC(y, d.getUTCMonth(), d.getUTCDate() - ((d.getUTCDay() + 6) % 7)));
    return monday.toISOString().slice(0, 10);
  };
  const groups = new Map<string, { key: Record<string, unknown>; rows: T[] }>();
  for (const row of rows) {
    const key: Record<string, unknown> = {};
    for (const g of spec.groupBy) key[g.field] = bucket(row[g.field], g.dateBucket);
    const id = JSON.stringify(spec.groupBy.map((g) => key[g.field]));
    const entry = groups.get(id) ?? { key, rows: [] };
    entry.rows.push(row);
    groups.set(id, entry);
  }
  return [...groups.values()].map(({ key, rows: rs }) => {
    const out: Record<string, unknown> = { ...key };
    for (const a of spec.aggregates) {
      const vals = a.field === undefined ? rs : rs.map((r) => r[a.field as string]).filter((x) => x !== null && x !== undefined);
      const nums = vals as unknown as number[];
      out[a.aggAlias] =
        a.aggFn === 'count' ? vals.length
        : a.aggFn === 'countDistinct' ? new Set(vals).size
        : a.aggFn === 'sum' ? nums.reduce((s, x) => s + x, 0)
        : a.aggFn === 'avg' ? (nums.length ? nums.reduce((s, x) => s + x, 0) / nums.length : null)
        : a.aggFn === 'min' ? (vals.length ? vals.reduce((m, x) => ((x as never) < (m as never) ? x : m)) : null)
        : vals.length ? vals.reduce((m, x) => ((x as never) > (m as never) ? x : m)) : null;
    }
    return out;
  });
}
