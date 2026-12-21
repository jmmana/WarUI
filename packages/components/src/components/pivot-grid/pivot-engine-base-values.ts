import type { ValueDef, Member } from './pivot-engine-nodes.js';
import type { WarPivotGridValue } from './pivot-engine-types.js';
import { getAggregatorOptions } from './pivot-engine-aggregator-options.js';
import { type WarPivotGridAggregator, type PivotAddContext, formatCellText } from './pivot-aggregators.js';
import { PIVOT_NUMERIC_AGGREGATES, classifyValue } from './pivot-values.js';
import { type PivotExprNode, parseExpression } from './pivot-expression.js';
import { BLANK_KEY } from './pivot-engine-keys.js';
import { type PivotDateLevel, dateMember, dateLevelInfo, type WarPivotGridField, type PivotDateMember } from './pivot-schema.js';
import { getGroupKey, getGroupSort, getGroupLabel } from './pivot-engine-date-groups.js';
import { PivotEngineRecordsBase } from './pivot-engine-base-records.js';


/** Value definitions and member lookup. */
export class PivotEngineValuesBase extends PivotEngineRecordsBase {
  protected valueDefs(): ValueDef[] {
    const c = this.vdCache;
    if (c && c.layout === this.layout && c.ver === this.schemaVersion)
      return c.defs;
    const ids = new Set<string>();
    const diag: string[] = [];
    const defs = this.layout.values.map((v) => this.valueDef(v, ids, diag));
    this.layoutDiag = diag;
    this.vdCache = { layout: this.layout, ver: this.schemaVersion, defs };
    return defs;
  }


  /** The resolved definition of one value field. */
  protected valueDef(
    v: WarPivotGridValue,
    ids: Set<string>,
    diag: string[],
  ): ValueDef {
    const type = this.schema.get(v.field)?.type;
    let aggregate = v.aggregate ?? (type === 'number' ? 'sum' : 'count');
    if (v.expression) aggregate = 'measure';
    let agg = v.expression
      ? this.registry.get('count')
      : this.registry.get(aggregate);
    if (!agg) {
      diag.push(
        `Unknown aggregate "${aggregate}" for "${v.field}"; using the default`,
      );
      aggregate = type === 'number' ? 'sum' : 'count';
      agg = this.registry.get(aggregate);
    }
    let id = v.id ?? v.field;
    for (let n = 2; ids.has(id); n += 1) id = `${v.id ?? v.field}#${n}`;
    ids.add(id);
    const nh = v.nullHandling ?? this.layout.nullHandling;
    const opts = getAggregatorOptions(
      v,
      v.numericMode ?? this.layout.numericMode,
      v.decimalScale ?? this.layout.decimalScale,
    );
    const ast = this.parseValueExpression(v, diag);
    const label = (agg as WarPivotGridAggregator).label;
    return {
      field: v.field,
      id,
      aggregate,
      caption:
        v.caption ??
        (v.expression
          ? v.field
          : `${this.defs.get(v.field)?.caption ?? v.field}${v.aggregate ? ` (${label ?? aggregate})` : ''}`),
      agg: agg as WarPivotGridAggregator,
      opts,
      cfg: v,
      nh,
      numericAgg: PIVOT_NUMERIC_AGGREGATES.has(aggregate),
      ...(ast ? { ast } : {}),
    };
  }


  /** The parsed measure expression of a value field, noting parse errors. */
  protected parseValueExpression(
    v: WarPivotGridValue,
    diag: string[],
  ): PivotExprNode | undefined {
    if (!v.expression) return undefined;
    try {
      return parseExpression(v.expression, this.layout.expressionLimits);
    } catch (error) {
      diag.push(
        `Expression of "${v.field}": ${String((error as Error).message)}`,
      );
      return undefined;
    }
  }


  /** The value of one record for one value field, after the null rules. */
  protected valueOf(i: number, d: ValueDef): unknown {
    const norm = this.norm[i]?.[d.field] ?? null;
    if (typeof norm === 'number' && Math.abs(norm) > Number.MAX_SAFE_INTEGER) {
      let set = this.unsafeRecs.get(d.id);
      if (!set) this.unsafeRecs.set(d.id, (set = new Set()));
      set.add(i);
    }
    const nh = d.nh;
    if (!nh) return norm;
    const rec = this.records[i];
    const src = this.defs.get(d.field)?.calculate || !rec ? norm : rec[d.field];
    const c = classifyValue(src, nh, d.numericAgg);
    if (c.kind === 'ok') return c.value;
    const t = nh.treatAs ?? 'ignore';
    if (t === 'zero') return 0;
    if (t === 'error') {
      let set = this.errRecs.get(d.id);
      if (!set) this.errRecs.set(d.id, (set = new Set()));
      set.add(i);
    }
    return null;
  }


  protected ctx(i: number, d: ValueDef): PivotAddContext {
    const o = d.cfg.orderBy;
    const w = d.cfg.weightField;
    return {
      index: i,
      ...(o ? { order: this.norm[i]?.[o] } : {}),
      ...(w ? { weight: this.norm[i]?.[w] } : {}),
    };
  }


  // ------------------------------------------------------------- members

  protected blank(level: string): Member {
    return {
      key: BLANK_KEY,
      label: this.cfg.blankMember?.caption ?? '(blank)',
      sort: null,
      raw: null,
      blank: true,
      level,
    };
  }


  protected cached(id: string, make: () => Member): Member {
    let m = this.memberCache.get(id);
    if (m) this.perf.hits += 1;
    else {
      this.perf.misses += 1;
      this.memberCache.set(id, (m = make()));
    }
    return m;
  }


  protected fieldMember(name: string, v: unknown): Member {
    if (v === null || v === undefined) return this.blank(name);
    const key = v instanceof Date ? String(v.getTime()) : formatCellText(v);
    return this.cached(`${name}\u0001${key}`, () => ({
      key,
      label: v instanceof Date ? v.toISOString().slice(0, 10) : formatCellText(v),
      sort: v instanceof Date ? v.getTime() : v,
      raw: v,
      blank: false,
      level: name,
    }));
  }


  protected dateMembers(
    name: string,
    v: unknown,
    levels: readonly PivotDateLevel[],
  ): Member[] {
    const def = this.defs.get(name);
    const h =
      def?.dateHierarchy ??
      (def?.groupBy
        ? { levels: [def.groupBy], timeZone: def.dateFormat?.timeZone }
        : undefined);
    if (!h) return [];
    if (def?.groupBy && !(v instanceof Date) && def.dateHierarchy === undefined)
      return [this.blank(`${name}.${def.groupBy}`)];
    if (!(v instanceof Date))
      return levels.map((l) => this.blank(`${name}.${l}`));
    const m = dateMember(v, h);
    if (def?.groupBy && !def.dateHierarchy)
      return [this.groupedMember(name, def, m)];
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


  /** One member per period of a `groupBy` date field. */
  protected groupedMember(
    name: string,
    def: WarPivotGridField,
    m: PivotDateMember,
  ): Member {
    const l = def.groupBy as PivotDateLevel;
    const key = getGroupKey(l, m);
    const sort = getGroupSort(l, m);
    const label = getGroupLabel(l, m, key, def.dateFormat, this.cfg.locale);
    return this.cached(`${name}.${l}\u0001${key}`, () => ({
      key,
      label,
      sort,
      raw: sort,
      blank: false,
      level: `${name}.${l}`,
    }));
  }
}
