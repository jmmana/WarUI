/** Headless pivot engine. It imports no DOM API and runs under Node.js. */
import {
  PivotAggregatorRegistry,
  pivotText,
  pivotValueKey,
  type WarPivotGridAggregator,
  type PivotAggregatorOptions,
} from './pivot-aggregators.js';
import {
  dateLevelInfo,
  dateMember,
  inferSchema,
  orderCalculated,
  parseDate,
  parseNumeric,
  type PivotArea,
  type PivotDataType,
  type PivotDateLevel,
  type PivotDiagnostic,
  type WarPivotGridField,
  type PivotFieldQuality,
  type WarPivotGridHierarchy,
  type WarPivotGridInferOptions,
  type PivotInferredField,
  type WarPivotGridRecord,
} from './pivot-schema.js';

export const PIVOT_RESULT_VERSION = 1;

export interface WarPivotGridValue {
  field: string;
  aggregate?: string;
  caption?: string;
  ignoreNulls?: boolean;
}

export interface WarPivotGridMemberFilter {
  include?: readonly unknown[];
  exclude?: readonly unknown[];
}

export interface WarPivotGridLayout {
  rows: readonly string[];
  columns: readonly string[];
  values: readonly WarPivotGridValue[];
  filters?: Readonly<Record<string, WarPivotGridMemberFilter>>;
}

export interface WarPivotGridBlankMember {
  caption?: string;
  position?: 'first' | 'last';
  /** Hide the blank member; its records still count in totals. */
  hidden?: boolean;
  /** `exclude` drops records with a blank axis value from everything. */
  policy?: 'include' | 'exclude';
}

export interface PivotEngineConfig {
  fields?: readonly WarPivotGridField[];
  hierarchies?: readonly WarPivotGridHierarchy[];
  inferTypes?: boolean | WarPivotGridInferOptions;
  blankMember?: WarPivotGridBlankMember;
  treatEmptyStringAsNull?: boolean;
  invalidValuePolicy?: 'null' | 'exclude' | 'keep';
  recordKey?: string;
  recalcStrategy?: 'incremental' | 'full';
  instrumentation?: { enabled?: boolean };
  sortLocale?: string;
  layout?: WarPivotGridLayout;
  registry?: PivotAggregatorRegistry;
}

export interface PivotAxisNode {
  key: string;
  label: string;
  /** Member keys from the top level down to this member. */
  path: string[];
  depth: number;
  /** Field (or level) this member belongs to. */
  level: string;
  blank?: boolean;
  children: PivotAxisNode[];
}

export interface WarPivotGridResult {
  schemaVersion: number;
  rowTree: PivotAxisNode;
  colTree: PivotAxisNode;
  values: { field: string; aggregate: string; caption: string }[];
  /** `cells[rowPathKey + '\u0001' + colPathKey][valueIndex]`. */
  cells: Record<string, unknown[]>;
  recordCount: number;
}

export interface WarPivotGridChanges {
  add?: readonly WarPivotGridRecord[];
  update?: readonly WarPivotGridRecord[];
  remove?: readonly unknown[];
}

export interface WarPivotGridChangeResult {
  applied: boolean;
  issues: string[];
  affectedCells: number;
  durationMs: number;
  strategy: 'incremental' | 'full';
}

export interface WarPivotGridPerformanceReport {
  stages: Record<string, number>;
  records: number;
  cache: { hits: number; misses: number };
  computes: number;
}

export interface WarPivotGridCellRecordsOptions {
  fields?: readonly string[];
  skip?: number;
  take?: number;
}

type Handler = (detail: unknown) => void;

/** Joins member keys into one string. `[]` is the grand total. */
export const pivotPathKey = (path: readonly string[]): string =>
  path.map((k) => `\u0000${k}`).join('');
export const pivotCellKey = (
  row: readonly string[],
  col: readonly string[],
): string => `${pivotPathKey(row)}\u0001${pivotPathKey(col)}`;

const BLANK_KEY = '\u0000blank';
interface Member {
  key: string;
  label: string;
  sort: unknown;
  raw: unknown;
  blank: boolean;
  level: string;
}
interface LiveNode {
  id: number;
  member: Member;
  pk: string;
  depth: number;
  parent: LiveNode | undefined;
  children: Map<string, LiveNode>;
  count: number;
}
interface Cell {
  recs: Set<number>;
  states: unknown[];
}
interface Placement {
  rows: LiveNode[];
  cols: LiveNode[];
}
interface Axis {
  roots: string[];
  /** Resolves one record to its members, top level first. */
  path(index: number): Member[] | 'drop';
}

const now = (): number =>
  typeof performance !== 'undefined' ? performance.now() : Date.now();

export class PivotEngine {
  readonly diagnostics: PivotDiagnostic[] = [];
  private readonly handlers = new Map<string, Set<Handler>>();
  private readonly registry: PivotAggregatorRegistry;
  private cfg: PivotEngineConfig;
  private layout: WarPivotGridLayout = { rows: [], columns: [], values: [] };
  private source: WarPivotGridRecord[] = [];
  private records: (WarPivotGridRecord | undefined)[] = [];
  private norm: (Record<string, unknown> | undefined)[] = [];
  private excluded = new Set<number>();
  private keyIndex = new Map<unknown, number>();
  private schema = new Map<string, PivotInferredField>();
  private defs = new Map<string, WarPivotGridField>();
  private quality = new Map<string, PivotFieldQuality>();
  private calcOrder: WarPivotGridField[] = [];
  private calcBroken = new Set<string>();
  private rowRoot = this.makeRoot();
  private colRoot = this.makeRoot();
  private cells = new Map<string, Cell>();
  private placements = new Map<number, Placement>();
  private nextId = 1;
  private memberCache = new Map<string, Member>();
  private snapshot: WarPivotGridResult | undefined;
  private disposed = false;
  private perf = {
    stages: {} as Record<string, number>,
    hits: 0,
    misses: 0,
    computes: 0,
  };
  private collator: Intl.Collator;
  /** Counts schema rebuilds, so callers can cache what they derive. */
  schemaVersion = 0;
  /** How many times a calculated field ran (for dependency tests). */
  calculateRuns = 0;
  private parentChildCache = new Map<string, Map<number, Member[] | 'drop'>>();

  constructor(config: PivotEngineConfig = {}) {
    this.cfg = config;
    this.registry = config.registry ?? new PivotAggregatorRegistry();
    this.collator = new Intl.Collator(config.sortLocale, { numeric: true });
    if (config.layout) this.layout = config.layout;
  }

  // ---------------------------------------------------------------- events

  on(event: string, handler: Handler): () => void {
    let set = this.handlers.get(event);
    if (!set) this.handlers.set(event, (set = new Set()));
    set.add(handler);
    return () => set.delete(handler);
  }

  private emit(event: string, detail?: unknown): void {
    for (const h of this.handlers.get(event) ?? []) h(detail);
  }

  private live(): void {
    if (this.disposed) throw new Error('PivotEngine is disposed');
  }

  registerAggregator(name: string, definition: WarPivotGridAggregator): void {
    this.live();
    this.registry.register(name, definition);
  }

  get aggregators(): readonly string[] {
    return this.registry.list();
  }

  // ----------------------------------------------------------------- data

  /** Replaces the data. The caller's array and objects are never changed. */
  setData(records: readonly WarPivotGridRecord[]): void {
    this.live();
    this.source = [...records];
    this.records = [...records];
    this.keyIndex.clear();
    this.excluded.clear();
    this.diagnostics.length = 0;
    this.quality.clear();
    this.memberCache.clear();
    this.parentChildCache.clear();
    const t = now();
    const infer = this.cfg.inferTypes;
    this.schema = inferSchema(
      this.source,
      [...(this.cfg.fields ?? [])],
      typeof infer === 'object' ? infer : {},
      this.diagnostics,
    );
    if (infer === false)
      for (const [k, v] of this.schema)
        if (v.source === 'inferred')
          this.schema.set(k, { ...v, type: 'string' });
    this.defs = new Map((this.cfg.fields ?? []).map((f) => [f.name, f]));
    const ordered = orderCalculated(this.cfg.fields ?? [], this.diagnostics);
    this.calcOrder = ordered.order;
    this.calcBroken = ordered.broken;
    this.emit('schemaInferred', { schema: this.getInferredSchema() });
    this.norm = this.records.map((r, i) =>
      r ? this.normalize(r, i, undefined, undefined) : undefined,
    );
    if (this.cfg.recordKey)
      this.records.forEach(
        (r, i) => r && this.keyIndex.set(r[this.cfg.recordKey as string], i),
      );
    this.stage('normalize', t);
    this.schemaVersion += 1;
    this.emitQuality();
    this.snapshot = undefined;
    this.rebuild();
  }

  hasKey(key: unknown): boolean {
    return this.keyIndex.has(key);
  }

  getInferredSchema(): Record<string, PivotInferredField> {
    return Object.fromEntries(this.schema);
  }

  getDataQualityReport(): {
    fields: Record<string, PivotFieldQuality>;
    totals: PivotFieldQuality;
    diagnostics: PivotDiagnostic[];
  } {
    const totals = { nulls: 0, invalid: 0, coerced: 0 };
    for (const q of this.quality.values()) {
      totals.nulls += q.nulls;
      totals.invalid += q.invalid;
      totals.coerced += q.coerced;
    }
    return {
      fields: Object.fromEntries(this.quality),
      totals,
      diagnostics: [...this.diagnostics],
    };
  }

  private emitQuality(): void {
    const r = this.getDataQualityReport();
    if (r.totals.nulls + r.totals.invalid + r.totals.coerced > 0)
      this.emit('dataQualityIssues', r);
  }

  private q(field: string): PivotFieldQuality {
    let q = this.quality.get(field);
    if (!q) this.quality.set(field, (q = { nulls: 0, invalid: 0, coerced: 0 }));
    return q;
  }

  /** Normalized values of all schema fields for one record. */
  private normalize(
    rec: WarPivotGridRecord,
    index: number,
    previous: Record<string, unknown> | undefined,
    changed: Set<string> | undefined,
  ): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    const emptyIsNull = this.cfg.treatEmptyStringAsNull !== false;
    const policy = this.cfg.invalidValuePolicy ?? 'null';
    for (const [name, info] of this.schema) {
      const def = this.defs.get(name);
      if (def?.calculate) continue;
      let v = rec[name];
      if (v === undefined || v === null || (emptyIsNull && v === '')) {
        this.q(name).nulls += 1;
        out[name] = null;
        continue;
      }
      switch (info.type) {
        case 'number': {
          if (typeof v === 'number' && Number.isFinite(v)) break;
          const n = parseNumeric(v);
          if (n !== undefined) {
            this.q(name).coerced += 1;
            v = n;
          } else v = this.invalid(name, v, policy, index);
          break;
        }
        case 'date': {
          if (v instanceof Date && !Number.isNaN(v.getTime())) break;
          const d = parseDate(v, this.inferFormats());
          if (d) {
            this.q(name).coerced += typeof v === 'string' ? 1 : 0;
            v = d;
          } else v = this.invalid(name, v, policy, index);
          break;
        }
        case 'boolean':
          if (typeof v !== 'boolean') {
            const s = pivotText(v).toLowerCase();
            if (s === 'true' || s === 'false') {
              this.q(name).coerced += 1;
              v = s === 'true';
            } else v = this.invalid(name, v, policy, index);
          }
          break;
        default:
          break;
      }
      out[name] = v;
    }
    const view: WarPivotGridRecord = { ...rec };
    const dirty = new Set(changed);
    for (const f of this.calcOrder) {
      const reuse =
        previous &&
        changed &&
        f.dependsOn &&
        !f.dependsOn.some((d) => dirty.has(d));
      if (reuse && f.name in previous) {
        out[f.name] = previous[f.name];
        view[f.name] = previous[f.name];
        continue;
      }
      if (this.calcBroken.has(f.name)) {
        out[f.name] = null;
        continue;
      }
      this.calculateRuns += 1;
      dirty.add(f.name);
      try {
        out[f.name] =
          (f.calculate as (r: WarPivotGridRecord) => unknown)(view) ?? null;
      } catch (error) {
        out[f.name] = null;
        this.diagnostics.push({
          code: 'calculate-error',
          field: f.name,
          message: `calculate threw for "${f.name}": ${String(error)}`,
        });
      }
      view[f.name] = out[f.name];
      if (!this.schema.has(f.name))
        this.schema.set(f.name, {
          type:
            f.dataType ??
            (typeof out[f.name] === 'number' ? 'number' : 'string'),
          source: 'explicit',
          ratio: 1,
          sampled: 0,
        });
    }
    return out;
  }

  private inferFormats(): readonly string[] {
    const o = this.cfg.inferTypes;
    return typeof o === 'object' && o.dateFormats
      ? ['iso', ...o.dateFormats]
      : ['iso'];
  }

  private invalid(
    name: string,
    v: unknown,
    policy: string,
    index: number,
  ): unknown {
    this.q(name).invalid += 1;
    if (policy === 'exclude') this.excluded.add(index);
    return policy === 'keep' ? v : null;
  }

  // --------------------------------------------------------------- layout

  /** Applies a layout. Rejected placements are reported and left out. */
  setLayout(layout: WarPivotGridLayout): {
    rejected: { field: string; area: string; reason: string }[];
  } {
    this.live();
    const rejected: { field: string; area: string; reason: string }[] = [];
    const hier = new Map((this.cfg.hierarchies ?? []).map((h) => [h.name, h]));
    const allowed = (field: string, area: PivotArea): boolean => {
      const a = this.defs.get(field)?.allowedAreas;
      if (a && !a.includes(area)) {
        rejected.push({
          field,
          area,
          reason: `"${field}" is not allowed in ${area}`,
        });
        return false;
      }
      return true;
    };
    const axis = (names: readonly string[], area: 'rows' | 'columns') => {
      const used = new Set<string>();
      for (const n of names) {
        const h = hier.get(n);
        for (const l of h?.levels ?? []) used.add(l);
      }
      return names.filter((n) => {
        if (!allowed(n, area)) return false;
        if (!hier.has(n) && used.has(n)) {
          rejected.push({
            field: n,
            area,
            reason: `"${n}" is already used by a hierarchy on the same axis`,
          });
          return false;
        }
        return true;
      });
    };
    const values = layout.values.filter((v) => {
      if (!allowed(v.field, 'values')) return false;
      if (v.aggregate && !this.registry.get(v.aggregate)) {
        rejected.push({
          field: v.field,
          area: 'values',
          reason: `Unknown aggregate "${v.aggregate}"`,
        });
        return false;
      }
      return true;
    });
    this.layout = {
      ...layout,
      rows: axis(layout.rows, 'rows'),
      columns: axis(layout.columns, 'columns'),
      values,
    };
    for (const r of rejected) this.emit('layoutRejected', r);
    this.snapshot = undefined;
    this.rebuild();
    return { rejected };
  }

  getLayout(): WarPivotGridLayout {
    return this.layout;
  }

  /** Field captions; `visible=false` fields are left out of lists. */
  getFieldList(): { name: string; caption: string; type: PivotDataType }[] {
    return [...this.schema]
      .filter(([n]) => this.defs.get(n)?.visible !== false)
      .map(([name, s]) => ({
        name,
        caption: this.defs.get(name)?.caption ?? name,
        type: s.type,
      }));
  }

  private valueDefs(): {
    field: string;
    aggregate: string;
    caption: string;
    agg: WarPivotGridAggregator;
    opts: PivotAggregatorOptions;
  }[] {
    const defs = this.layout.values.length ? this.layout.values : [];
    return defs.map((v) => {
      const type = this.schema.get(v.field)?.type;
      const aggregate = v.aggregate ?? (type === 'number' ? 'sum' : 'count');
      return {
        field: v.field,
        aggregate,
        caption:
          v.caption ??
          `${this.defs.get(v.field)?.caption ?? v.field}${v.aggregate ? ` (${aggregate})` : ''}`,
        agg: this.registry.get(aggregate) as WarPivotGridAggregator,
        opts: { ignoreNulls: v.ignoreNulls !== false },
      };
    });
  }

  // ------------------------------------------------------------- members

  private blank(level: string): Member {
    return {
      key: BLANK_KEY,
      label: this.cfg.blankMember?.caption ?? '(blank)',
      sort: null,
      raw: null,
      blank: true,
      level,
    };
  }

  private cached(id: string, make: () => Member): Member {
    let m = this.memberCache.get(id);
    if (m) this.perf.hits += 1;
    else {
      this.perf.misses += 1;
      this.memberCache.set(id, (m = make()));
    }
    return m;
  }

  private fieldMember(name: string, v: unknown): Member {
    if (v === null || v === undefined) return this.blank(name);
    const key = v instanceof Date ? String(v.getTime()) : pivotText(v);
    return this.cached(`${name}\u0001${key}`, () => ({
      key,
      label: v instanceof Date ? v.toISOString().slice(0, 10) : pivotText(v),
      sort: v instanceof Date ? v.getTime() : v,
      raw: v,
      blank: false,
      level: name,
    }));
  }

  private dateMembers(
    name: string,
    v: unknown,
    levels: readonly PivotDateLevel[],
  ): Member[] {
    const h = this.defs.get(name)?.dateHierarchy;
    if (!h) return [];
    if (!(v instanceof Date))
      return levels.map((l) => this.blank(`${name}.${l}`));
    const m = dateMember(v, h);
    return levels.map((l) => {
      const info = dateLevelInfo(l, m, h);
      return this.cached(`${name}.${l}\u0001${info.key}`, () => ({
        key: info.key,
        label: info.label,
        sort: info.sort,
        raw: info.sort,
        blank: false,
        level: `${name}.${l}`,
      }));
    });
  }

  private axisFor(names: readonly string[]): Axis {
    const hier = new Map((this.cfg.hierarchies ?? []).map((h) => [h.name, h]));
    const parts: ((i: number) => Member[] | 'drop')[] = [];
    for (const name of names) {
      const h = hier.get(name);
      const def = this.defs.get(name);
      if (h?.parentKey && h.childKey)
        parts.push((i) => this.parentChildPath(h, i));
      else if (h?.levels)
        parts.push((i) => {
          const out: Member[] = [];
          for (const l of h.levels as readonly string[]) {
            const v = this.norm[i]?.[l];
            if (h.hideEmptyLevels && (v === null || v === undefined)) continue;
            out.push(this.fieldMember(l, v));
          }
          return out;
        });
      else if (def?.dateHierarchy)
        parts.push((i) =>
          this.dateMembers(
            name,
            this.norm[i]?.[name],
            def.dateHierarchy?.levels ?? ['year'],
          ),
        );
      else parts.push((i) => [this.fieldMember(name, this.norm[i]?.[name])]);
    }
    return {
      roots: [...names],
      path: (i) => {
        const out: Member[] = [];
        for (const p of parts) {
          const m = p(i);
          if (m === 'drop') return 'drop';
          out.push(...m);
        }
        if (
          this.cfg.blankMember?.policy === 'exclude' &&
          out.some((m) => m.blank)
        )
          return 'drop';
        return out;
      },
    };
  }

  private parentChildPath(
    h: WarPivotGridHierarchy,
    index: number,
  ): Member[] | 'drop' {
    let cache = this.parentChildCache.get(h.name);
    if (!cache) {
      cache = new Map();
      this.parentChildCache.set(h.name, cache);
      const byKey = new Map<string, number>();
      this.records.forEach(
        (r, i) => r && byKey.set(String(r[h.childKey as string]), i),
      );
      const reportedCycle = new Set<number>();
      this.records.forEach((r, i) => {
        if (!r) return;
        const chain: number[] = [i];
        const seen = new Set<number>([i]);
        let cur = i;
        let drop = false;
        for (;;) {
          const pk = this.records[cur]?.[h.parentKey as string];
          if (pk === null || pk === undefined || pk === '') break;
          const next = byKey.get(pivotText(pk));
          if (next === undefined) {
            const policy = h.orphanPolicy ?? 'root';
            if (policy !== 'root') drop = true;
            if (policy === 'error')
              this.diagnostics.push({
                code: 'orphan',
                message: `Orphan "${String(r[h.childKey as string])}" in "${h.name}"`,
              });
            break;
          }
          if (seen.has(next)) {
            if (!reportedCycle.has(cur)) {
              reportedCycle.add(cur);
              this.diagnostics.push({
                code: 'hierarchy-cycle',
                field: h.name,
                message: `Cycle in hierarchy "${h.name}" at "${String(this.records[next]?.[h.childKey as string])}"`,
              });
            }
            break;
          }
          seen.add(next);
          chain.unshift(next);
          cur = next;
        }
        cache?.set(
          i,
          drop
            ? 'drop'
            : chain.map((ri) => {
                const rec = this.records[ri] as WarPivotGridRecord;
                const key = String(rec[h.childKey as string]);
                return this.cached(`${h.name}\u0001${key}`, () => ({
                  key,
                  label: String(
                    rec[
                      (h as { captionField?: string }).captionField ??
                        h.childKey ??
                        ''
                    ],
                  ),
                  sort: key,
                  raw: key,
                  blank: false,
                  level: h.name,
                }));
              }),
        );
      });
    }
    return cache.get(index) ?? 'drop';
  }

  // ----------------------------------------------------------------- trees

  private makeRoot(): LiveNode {
    return {
      id: 0,
      member: {
        key: '',
        label: '',
        sort: null,
        raw: null,
        blank: false,
        level: '',
      },
      pk: '',
      depth: 0,
      parent: undefined,
      children: new Map(),
      count: 0,
    };
  }

  private descend(root: LiveNode, members: readonly Member[]): LiveNode[] {
    const chain = [root];
    let node = root;
    for (const m of members) {
      let next = node.children.get(m.key);
      if (!next) {
        next = {
          id: this.nextId++,
          member: m,
          pk: `${node.pk}\u0000${m.key}`,
          depth: node.depth + 1,
          parent: node,
          children: new Map(),
          count: 0,
        };
        node.children.set(m.key, next);
      }
      chain.push(next);
      node = next;
    }
    return chain;
  }

  private passes(i: number): boolean {
    const filters = this.layout.filters;
    if (!filters) return true;
    for (const [field, f] of Object.entries(filters)) {
      const k = pivotValueKey(this.norm[i]?.[field] ?? null);
      if (f.include && !f.include.some((x) => pivotValueKey(x ?? null) === k))
        return false;
      if (f.exclude?.some((x) => pivotValueKey(x ?? null) === k)) return false;
    }
    return true;
  }

  private rowAxis: Axis = { roots: [], path: () => [] };
  private colAxis: Axis = { roots: [], path: () => [] };

  private rebuild(): void {
    this.rowRoot = this.makeRoot();
    this.colRoot = this.makeRoot();
    this.cells.clear();
    this.placements.clear();
    this.parentChildCache.clear();
    this.rowAxis = this.axisFor(this.layout.rows);
    this.colAxis = this.axisFor(this.layout.columns);
    const t = now();
    this.records.forEach((r, i) => r && this.place(i));
    this.stage('aggregate', t);
    this.perf.computes += 1;
  }

  private place(i: number): void {
    if (this.excluded.has(i) || !this.passes(i)) return;
    const rm = this.rowAxis.path(i);
    const cm = this.colAxis.path(i);
    if (rm === 'drop' || cm === 'drop') return;
    const rows = this.descend(this.rowRoot, rm);
    const cols = this.descend(this.colRoot, cm);
    for (const n of rows) n.count += 1;
    for (const n of cols) n.count += 1;
    this.placements.set(i, { rows, cols });
    const defs = this.valueDefs();
    for (const rn of rows)
      for (const cn of cols) {
        const key = `${rn.pk}\u0001${cn.pk}`;
        let cell = this.cells.get(key);
        if (!cell) {
          cell = {
            recs: new Set(),
            states: defs.map((d) => d.agg.init(d.opts)),
          };
          this.cells.set(key, cell);
        }
        cell.recs.add(i);
        defs.forEach((d, vi) => {
          cell.states[vi] = d.agg.add(
            cell.states[vi],
            this.norm[i]?.[d.field] ?? null,
            d.opts,
          );
        });
      }
  }

  /** Removes a record; returns the keys of the cells it touched. */
  private unplace(i: number): string[] {
    const p = this.placements.get(i);
    if (!p) return [];
    this.placements.delete(i);
    const defs = this.valueDefs();
    const touched: string[] = [];
    for (const rn of p.rows)
      for (const cn of p.cols) {
        const key = `${rn.pk}\u0001${cn.pk}`;
        const cell = this.cells.get(key);
        if (!cell) continue;
        touched.push(key);
        cell.recs.delete(i);
        if (!cell.recs.size) {
          this.cells.delete(key);
          continue;
        }
        defs.forEach((d, vi) => {
          if (d.agg.remove)
            cell.states[vi] = d.agg.remove(
              cell.states[vi],
              this.norm[i]?.[d.field] ?? null,
              d.opts,
            );
          else {
            let s = d.agg.init(d.opts);
            for (const r of cell.recs)
              s = d.agg.add(s, this.norm[r]?.[d.field] ?? null, d.opts);
            cell.states[vi] = s;
          }
        });
      }
    for (const list of [p.rows, p.cols])
      for (const n of list) {
        n.count -= 1;
        if (n.count <= 0 && n.parent) n.parent.children.delete(n.member.key);
      }
    return touched;
  }

  // -------------------------------------------------------------- changes

  /** Applies a change set atomically. */
  applyChanges(changes: WarPivotGridChanges): WarPivotGridChangeResult {
    this.live();
    const t = now();
    const key = this.cfg.recordKey;
    const issues: string[] = [];
    const fail = (): WarPivotGridChangeResult => ({
      applied: false,
      issues,
      affectedCells: 0,
      durationMs: now() - t,
      strategy: 'incremental',
    });
    if (!key) {
      issues.push('applyChanges needs config.recordKey');
      return fail();
    }
    const pending = new Map(this.keyIndex);
    for (const r of [...(changes.add ?? []), ...(changes.update ?? [])])
      if (r[key] === undefined || r[key] === null)
        issues.push(`record without "${key}"`);
    if (issues.length) return fail();
    for (const r of changes.add ?? []) {
      const k = r[key];
      if (pending.has(k)) issues.push(`add: key "${String(k)}" already exists`);
      else pending.set(k, -1);
    }
    for (const r of changes.update ?? [])
      if (!pending.has(r[key]))
        issues.push(`update: unknown key "${String(r[key])}"`);
    for (const k of changes.remove ?? [])
      if (!pending.has(k)) issues.push(`remove: unknown key "${String(k)}"`);
    if (issues.length) return fail();
    const full = this.cfg.recalcStrategy === 'full';
    const touched = new Set<string>();
    for (const k of changes.remove ?? []) {
      const i = this.keyIndex.get(k) as number;
      for (const c of this.unplace(i)) touched.add(c);
      this.records[i] = undefined;
      this.norm[i] = undefined;
      this.keyIndex.delete(k);
    }
    for (const r of changes.update ?? []) {
      const i = this.keyIndex.get(r[key]) as number;
      const old = this.records[i] as WarPivotGridRecord;
      const changed = new Set(
        [...new Set([...Object.keys(old), ...Object.keys(r)])].filter(
          (f) => old[f] !== r[f],
        ),
      );
      for (const c of this.unplace(i)) touched.add(c);
      this.records[i] = r;
      this.norm[i] = this.normalize(r, i, this.norm[i], changed);
      this.place(i);
      this.placements
        .get(i)
        ?.rows.forEach((rn) =>
          this.placements
            .get(i)
            ?.cols.forEach((cn) => touched.add(`${rn.pk}\u0001${cn.pk}`)),
        );
    }
    for (const r of changes.add ?? []) {
      const i = this.records.length;
      this.records.push(r);
      this.norm.push(this.normalize(r, i, undefined, undefined));
      this.keyIndex.set(r[key], i);
      this.place(i);
      this.placements
        .get(i)
        ?.rows.forEach((rn) =>
          this.placements
            .get(i)
            ?.cols.forEach((cn) => touched.add(`${rn.pk}\u0001${cn.pk}`)),
        );
    }
    this.snapshot = undefined;
    this.parentChildCache.clear();
    if (full) this.rebuild();
    const result: WarPivotGridChangeResult = {
      applied: true,
      issues,
      affectedCells: touched.size,
      durationMs: now() - t,
      strategy: full ? 'full' : 'incremental',
    };
    this.emit('changesApplied', result);
    return result;
  }

  // --------------------------------------------------------------- result

  private stage(name: string, since: number): void {
    if (this.cfg.instrumentation?.enabled)
      this.perf.stages[name] = (this.perf.stages[name] ?? 0) + (now() - since);
  }

  /** Computes (when needed) and returns the plain, versioned result. */
  compute(): WarPivotGridResult {
    this.live();
    if (this.snapshot) return this.snapshot;
    const t = now();
    const defs = this.valueDefs();
    const cells: Record<string, unknown[]> = {};
    for (const [k, c] of this.cells)
      cells[k] = defs.map((d, vi) => d.agg.result(c.states[vi], d.opts));
    this.stage('snapshot', t);
    const t2 = now();
    const result: WarPivotGridResult = {
      schemaVersion: PIVOT_RESULT_VERSION,
      rowTree: this.plainTree(this.rowRoot, this.layout.rows),
      colTree: this.plainTree(this.colRoot, this.layout.columns),
      values: defs.map(({ field, aggregate, caption }) => ({
        field,
        aggregate,
        caption,
      })),
      cells,
      recordCount: this.placements.size,
    };
    this.stage('sort', t2);
    this.snapshot = result;
    this.emit('computed', { recordCount: result.recordCount });
    return result;
  }

  getResult(): WarPivotGridResult {
    return this.compute();
  }

  private plainTree(node: LiveNode, names: readonly string[]): PivotAxisNode {
    const hide = this.cfg.blankMember?.hidden === true;
    const convert = (n: LiveNode, path: string[]): PivotAxisNode => ({
      key: n.member.key,
      label: n.member.label,
      path,
      depth: n.depth,
      level: n.member.level,
      ...(n.member.blank ? { blank: true } : {}),
      children: this.sortedChildren(n)
        .filter((c) => !(hide && c.member.blank))
        .map((c) => convert(c, [...path, c.member.key])),
    });
    void names;
    return convert(node, []);
  }

  private sortedChildren(n: LiveNode): LiveNode[] {
    const list = [...n.children.values()];
    if (list.length < 2) return list;
    const level = list[0]?.member.level ?? '';
    const base = level.includes('.')
      ? level.slice(0, level.indexOf('.'))
      : level;
    const def = this.defs.get(level) ?? this.defs.get(base);
    const collator = def?.sortLocale
      ? new Intl.Collator(def.sortLocale, { numeric: true })
      : this.collator;
    const dir = def?.sortOrder === 'desc' ? -1 : 1;
    const pos = this.cfg.blankMember?.position ?? 'last';
    const order = def?.customOrder?.map((x) => String(x));
    const cmpVal = (a: Member, b: Member): number => {
      if (def?.compare)
        return def.compare(
          { key: a.key, caption: a.label },
          { key: b.key, caption: b.label },
        );
      if (def?.sortBy === 'caption') return collator.compare(a.label, b.label);
      if (typeof a.sort === 'number' && typeof b.sort === 'number')
        return a.sort - b.sort;
      return collator.compare(String(a.sort), String(b.sort));
    };
    return list.sort((x, y) => {
      const a = x.member;
      const b = y.member;
      if (a.blank || b.blank) {
        if (a.blank && b.blank) return 0;
        return (a.blank ? 1 : -1) * (pos === 'first' ? -1 : 1);
      }
      if (def?.sortBy === 'custom' && order) {
        const ia = order.indexOf(a.key);
        const ib = order.indexOf(b.key);
        if (ia >= 0 && ib >= 0) return (ia - ib) * dir;
        if (ia >= 0) return -1;
        if (ib >= 0) return 1;
        return collator.compare(a.label, b.label);
      }
      return cmpVal(a, b) * dir;
    });
  }

  /** The raw, unformatted value of one cell; undefined when it has no records. */
  getCellValue(
    rowPath: readonly string[],
    colPath: readonly string[],
    valueIndex = 0,
  ): unknown {
    this.live();
    return this.compute().cells[pivotCellKey(rowPath, colPath)]?.[valueIndex];
  }

  /** Source records behind one cell, in source order, with paging. */
  getCellRecords(
    rowPath: readonly string[],
    colPath: readonly string[],
    options: WarPivotGridCellRecordsOptions = {},
  ): WarPivotGridRecord[] {
    this.live();
    const cell = this.cells.get(pivotCellKey(rowPath, colPath));
    if (!cell) return [];
    const ids = [...cell.recs].sort((a, b) => a - b);
    const page = ids.slice(
      options.skip ?? 0,
      options.take === undefined
        ? undefined
        : (options.skip ?? 0) + options.take,
    );
    return page.map((i) => {
      const rec = this.records[i] as WarPivotGridRecord;
      if (!options.fields) return rec;
      return Object.fromEntries(options.fields.map((f) => [f, rec[f]]));
    });
  }

  /** Every distinct member of one field, unfiltered, in sorted order. */
  getFieldMembers(
    field: string,
  ): { key: string; label: string; value: unknown }[] {
    this.live();
    const root = this.makeRoot();
    const members = new Map<string, Member>();
    this.records.forEach((r, i) => {
      if (!r) return;
      const m = this.fieldMember(field, this.norm[i]?.[field]);
      members.set(m.key, m);
      this.descend(root, [m]);
    });
    return this.sortedChildren(root).map((n) => ({
      key: n.member.key,
      label: n.member.label,
      value: n.member.raw,
    }));
  }

  /** Direct children of one hierarchy path, in sorted order. */
  getHierarchyMembers(
    name: string,
    path: readonly string[] = [],
  ): { key: string; label: string }[] {
    this.live();
    const axis = this.axisFor([name]);
    const root = this.makeRoot();
    this.records.forEach((r, i) => {
      if (!r || this.excluded.has(i)) return;
      const members = axis.path(i);
      if (members === 'drop') return;
      for (const n of this.descend(root, members)) n.count += 1;
    });
    let node: LiveNode | undefined = root;
    for (const k of path) node = node?.children.get(k);
    return this.sortedChildren(node ?? this.makeRoot()).map((c) => ({
      key: c.member.key,
      label: c.member.label,
    }));
  }

  /** Same-axis member order of the current result, top level first. */
  getPerformanceReport(): WarPivotGridPerformanceReport {
    return {
      stages: { ...this.perf.stages },
      records: this.placements.size,
      cache: { hits: this.perf.hits, misses: this.perf.misses },
      computes: this.perf.computes,
    };
  }

  clearCaches(): void {
    this.live();
    this.memberCache.clear();
    this.parentChildCache.clear();
    this.snapshot = undefined;
    this.perf = {
      stages: {},
      hits: 0,
      misses: 0,
      computes: this.perf.computes,
    };
  }

  dispose(): void {
    this.disposed = true;
    this.handlers.clear();
    this.cells.clear();
    this.placements.clear();
    this.memberCache.clear();
    this.records = [];
    this.norm = [];
    this.snapshot = undefined;
  }
}

export function createPivotEngine(config: PivotEngineConfig = {}): PivotEngine {
  return new PivotEngine(config);
}

/** Reads one cell from a plain result (also one made by a worker or provider). */
export function pivotResultCell(
  result: WarPivotGridResult,
  rowPath: readonly string[],
  colPath: readonly string[],
  valueIndex = 0,
): unknown {
  return result.cells[pivotCellKey(rowPath, colPath)]?.[valueIndex];
}

/** Median and p95 compute time over `iterations` full computations. */
export function benchmarkPivot(
  records: readonly WarPivotGridRecord[],
  config: PivotEngineConfig,
  iterations = 5,
): { median: number; p95: number; iterations: number; samples: number[] } {
  const samples: number[] = [];
  for (let i = 0; i < iterations; i += 1) {
    const e = createPivotEngine(config);
    const t = now();
    e.setData(records);
    e.compute();
    samples.push(now() - t);
    e.dispose();
  }
  const s = [...samples].sort((a, b) => a - b);
  const at = (p: number) =>
    s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)] ?? 0;
  return { median: at(0.5), p95: at(0.95), iterations, samples };
}
