import type { Axis, Member, LiveNode } from './pivot-engine-nodes.js';
import type { WarPivotGridHierarchy, WarPivotGridRecord } from './pivot-schema.js';
import { formatCellText, getValueKey } from './pivot-aggregators.js';
import { PivotEngineValuesBase } from './pivot-engine-base-values.js';


/** Axis trees and hierarchy paths. */
export class PivotEngineAxesBase extends PivotEngineValuesBase {
  protected axisFor(names: readonly string[]): Axis {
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
      else if (def?.dateHierarchy || def?.groupBy)
        parts.push((i) =>
          this.dateMembers(
            name,
            this.norm[i]?.[name],
            def.dateHierarchy?.levels ?? [def.groupBy ?? 'year'],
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


  protected parentChildPath(
    h: WarPivotGridHierarchy,
    index: number,
  ): Member[] | 'drop' {
    let cache = this.parentChildCache.get(h.name);
    if (!cache) {
      cache = this.buildParentChildCache(h);
      this.parentChildCache.set(h.name, cache);
    }
    return cache.get(index) ?? 'drop';
  }


  /** The member chain of every record of a parent-child hierarchy. */
  protected buildParentChildCache(
    h: WarPivotGridHierarchy,
  ): Map<number, Member[] | 'drop'> {
    const cache = new Map<number, Member[] | 'drop'>();
    const byKey = new Map<string, number>();
    this.records.forEach(
      (r, i) => r && byKey.set(String(r[h.childKey as string]), i),
    );
    const reportedCycle = new Set<number>();
    this.records.forEach((r, i) => {
      if (!r) return;
      const { chain, drop } = this.ancestorChain(h, r, i, byKey, reportedCycle);
      cache.set(i, drop ? 'drop' : this.chainMembers(h, chain));
    });
    return cache;
  }


  /** The record indexes from the root down to a record, and whether to drop it. */
  protected ancestorChain(
    h: WarPivotGridHierarchy,
    r: WarPivotGridRecord,
    i: number,
    byKey: Map<string, number>,
    reportedCycle: Set<number>,
  ): { chain: number[]; drop: boolean } {
    const chain: number[] = [i];
    const seen = new Set<number>([i]);
    let cur = i;
    let shouldDrop = false;
    for (;;) {
      const pk = this.records[cur]?.[h.parentKey as string];
      if (pk === null || pk === undefined || pk === '') break;
      const next = byKey.get(formatCellText(pk));
      if (next === undefined) {
        const policy = h.orphanPolicy ?? 'root';
        if (policy !== 'root') shouldDrop = true;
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
    return { chain, drop: shouldDrop };
  }


  /** The members of a record chain of a parent-child hierarchy. */
  protected chainMembers(h: WarPivotGridHierarchy, chain: number[]): Member[] {
    return chain.map((ri) => {
      const rec = this.records[ri] as WarPivotGridRecord;
      const key = String(rec[h.childKey as string]);
      return this.cached(`${h.name}\u0001${key}`, () => ({
        key,
        label: String(
          rec[
            (h as { captionField?: string }).captionField ?? h.childKey ?? ''
          ],
        ),
        sort: key,
        raw: key,
        blank: false,
        level: h.name,
      }));
    });
  }


  // ----------------------------------------------------------------- trees

  protected descend(root: LiveNode, members: readonly Member[]): LiveNode[] {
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


  protected passes(i: number): boolean {
    const rf = this.layout.recordFilter;
    if (rf) {
      const norm = this.norm[i];
      const member = (f: string) => this.fieldMember(f, norm?.[f]);
      if (
        !rf({
          record: this.records[i] as WarPivotGridRecord,
          key: (f) => member(f).key,
          label: (f) => member(f).label,
          value: (f) => norm?.[f],
        })
      )
        return false;
    }
    const filters = this.layout.filters;
    if (!filters) return true;
    let sets = this.filterSets.get(filters);
    if (!sets) {
      sets = Object.entries(filters).map(([field, f]) => ({
        field,
        inc: f.include
          ? new Set(f.include.map((x) => getValueKey(x ?? null)))
          : undefined,
        exc: f.exclude
          ? new Set(f.exclude.map((x) => getValueKey(x ?? null)))
          : undefined,
      }));
      this.filterSets.set(filters, sets);
    }
    for (const f of sets) {
      const k = getValueKey(this.norm[i]?.[f.field] ?? null);
      if (f.inc && !f.inc.has(k)) return false;
      if (f.exc?.has(k)) return false;
    }
    return true;
  }
}
