import { type WarPivotGridRecord, parseNumeric, parseDate } from './pivot-schema.js';
import { formatCellText } from './pivot-aggregators.js';
import { PivotEngineStateBase } from './pivot-engine-base-state.js';


/** Record normalization and coercion. */
export class PivotEngineRecordsBase extends PivotEngineStateBase {
  /** Normalized values of all schema fields for one record. */
  protected normalize(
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
      const v = rec[name];
      if (v === undefined || v === null || (emptyIsNull && v === '')) {
        this.q(name).nulls += 1;
        out[name] = null;
        continue;
      }
      out[name] = this.coerce(name, info.type, v, policy, index);
    }
    this.runCalculated(rec, out, previous, changed);
    return out;
  }


  /** A value converted to the type of its field, or handled by the invalid policy. */
  protected coerce(
    name: string,
    type: string,
    v: unknown,
    policy: string,
    index: number,
  ): unknown {
    switch (type) {
      case 'number': {
        if (typeof v === 'number' && Number.isFinite(v)) return v;
        const n = parseNumeric(v);
        if (n === undefined) return this.invalid(name, v, policy, index);
        this.q(name).coerced += 1;
        return n;
      }
      case 'date': {
        if (v instanceof Date && !Number.isNaN(v.getTime())) return v;
        const d = parseDate(v, this.inferFormats());
        if (!d) return this.invalid(name, v, policy, index);
        this.q(name).coerced += typeof v === 'string' ? 1 : 0;
        return d;
      }
      case 'boolean': {
        if (typeof v === 'boolean') return v;
        const s = formatCellText(v).toLowerCase();
        if (s !== 'true' && s !== 'false')
          return this.invalid(name, v, policy, index);
        this.q(name).coerced += 1;
        return s === 'true';
      }
      default:
        return v;
    }
  }


  /** Fills the calculated fields of a record, reusing unchanged results. */
  protected runCalculated(
    rec: WarPivotGridRecord,
    out: Record<string, unknown>,
    previous: Record<string, unknown> | undefined,
    changed: Set<string> | undefined,
  ) {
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
  }


  protected inferFormats(): readonly string[] {
    const o = this.cfg.inferTypes;
    return typeof o === 'object' && o.dateFormats
      ? ['iso', ...o.dateFormats]
      : ['iso'];
  }


  protected invalid(
    name: string,
    v: unknown,
    policy: string,
    index: number,
  ): unknown {
    this.q(name).invalid += 1;
    if (policy === 'exclude') this.excluded.add(index);
    return policy === 'keep' ? v : null;
  }
}
