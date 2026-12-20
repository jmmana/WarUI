import { type ValueDef, type Cell, type CalcItemContext, NON_ADDITIVE_AGGREGATES, type LiveNode, type Member } from './pivot-engine-nodes.js';
import { type PivotExprNode, evaluateExpression, PivotExprError, parseExpression } from './pivot-expression.js';
import type { WarPivotGridCalculatedItem, PivotAxisNode, WarPivotGridResult } from './pivot-engine-types.js';
import { pivotCellKey } from './pivot-engine-keys.js';
import { addToTotal } from './pivot-engine-totals.js';
import { PivotEngineLayoutBase } from './pivot-engine-base-layout.js';


/** Cell results, calculated items and result trees. */
export class PivotEngineCellsBase extends PivotEngineLayoutBase {
  protected cellResult(
    d: ValueDef,
    vi: number,
    c: Cell,
    k: string,
    markError: (k: string, vi: number, kind: string, r: number[]) => void,
    diagnostics: string[],
  ): unknown {
    const bad = this.errRecs.get(d.id);
    if (bad?.size) {
      const hit = [...c.recs].filter((r) => bad.has(r));
      if (hit.length) {
        markError(k, vi, 'error', hit);
        return undefined;
      }
    }
    try {
      if (d.ast) return this.measure(d.ast, c);
      const v = d.agg.result(c.states[vi], d.opts);
      const t = d.agg.valueType;
      if (t && t !== 'any' && v !== null && v !== undefined) {
        const ok = t === 'date' ? v instanceof Date : typeof v === t;
        if (!ok) {
          markError(k, vi, 'error', []);
          diagnostics.push(`"${d.id}" returned ${typeof v}, expected ${t}`);
          return undefined;
        }
      }
      return v;
    } catch (error) {
      markError(k, vi, 'error', []);
      const msg = `"${d.id}" failed: ${String((error as Error).message)}`;
      if (!diagnostics.includes(msg)) diagnostics.push(msg);
      return undefined;
    }
  }


  /** Measure scope: evaluates an expression with aggregates over the cell records. */
  protected measure(ast: PivotExprNode, c: Cell): unknown {
    const col = (field: string): number[] => {
      const out: number[] = [];
      for (const r of c.recs) {
        const v = this.norm[r]?.[field];
        if (typeof v === 'number' && Number.isFinite(v)) out.push(v);
      }
      return out;
    };
    try {
      return evaluateExpression(ast, {
        ref: () => null,
        aggregate: (fn, field) => {
          if (fn === 'COUNT') {
            let n = 0;
            for (const r of c.recs) if (this.norm[r]?.[field] != null) n += 1;
            return n;
          }
          const xs = col(field);
          if (!xs.length) return null;
          if (fn === 'SUM') return xs.reduce((a, b) => a + b, 0);
          if (fn === 'AVG') return xs.reduce((a, b) => a + b, 0) / xs.length;
          return fn === 'MIN' ? Math.min(...xs) : Math.max(...xs);
        },
        functions: this.exprFunctions,
        limits: this.layout.expressionLimits ?? this.calcLimits,
      });
    } catch (error) {
      if (error instanceof PivotExprError) return undefined;
      throw error;
    }
  }


  /** Adds a calculated item to the plain trees and the effective cells. */
  protected calcItem(
    item: WarPivotGridCalculatedItem,
    rowTree: PivotAxisNode,
    colTree: PivotAxisNode,
    eff: Map<string, unknown[]>,
    defs: ValueDef[],
    errors: NonNullable<WarPivotGridResult['errors']>,
    diagnostics: string[],
  ): void {
    let ast: PivotExprNode;
    try {
      ast = parseExpression(item.expression, this.layout.expressionLimits);
    } catch (error) {
      diagnostics.push(
        `Calculated item "${item.name}": ${String((error as Error).message)}`,
      );
      return;
    }
    const all = (t: PivotAxisNode): PivotAxisNode[] => [
      t,
      ...t.children.flatMap(all),
    ];
    const onRows = all(rowTree).some((n) => n.level === item.field);
    const onCols = !onRows && all(colTree).some((n) => n.level === item.field);
    if (!onRows && !onCols) {
      diagnostics.push(
        `Calculated item "${item.name}": "${item.field}" is not on an axis`,
      );
      return;
    }
    const tree = onRows ? rowTree : colTree;
    const other = all(onRows ? colTree : rowTree);
    const parents = all(tree).filter((n) =>
      n.children.some((c) => c.level === item.field),
    );
    const ctx: CalcItemContext = {
      item,
      ast,
      onRows,
      other,
      eff,
      defs,
      errors,
      diagnostics,
    };
    for (const parent of parents) this.addCalcMember(ctx, parent);
  }


  /** Adds the calculated member below one parent, with its cells. */
  protected addCalcMember(ctx: CalcItemContext, parent: PivotAxisNode) {
    const { item, diagnostics } = ctx;
    if (
      parent.children.some((c) => c.key === item.name || c.label === item.name)
    ) {
      diagnostics.push(
        `Calculated item "${item.name}" collides with a member of "${item.field}"`,
      );
      return;
    }
    const node: PivotAxisNode = {
      key: item.name,
      label: item.name,
      path: [...parent.path, item.name],
      depth: parent.depth + 1,
      level: item.field,
      calculated: true,
      children: [],
    };
    const used = new Set<string>();
    for (const o of ctx.other) this.calcCells(ctx, parent, node, o, used);
    const pos = item.position ?? 'last';
    if (pos === 'first') parent.children.unshift(node);
    else if (pos.startsWith('after:')) {
      const at = parent.children.findIndex(
        (c) => c.key === pos.slice(6) || c.label === pos.slice(6),
      );
      parent.children.splice(at < 0 ? parent.children.length : at + 1, 0, node);
    } else parent.children.push(node);
    if (item.hideSourceMembers)
      parent.children = parent.children.filter(
        (c) => c.calculated || !used.has(c.key),
      );
  }


  /** Evaluates the item for every value at one position of the other axis. */
  protected calcCells(
    ctx: CalcItemContext,
    parent: PivotAxisNode,
    node: PivotAxisNode,
    o: PivotAxisNode,
    used: Set<string>,
  ) {
    const { item, eff, defs, errors, diagnostics, onRows } = ctx;
    const keyOf = (np: readonly string[], op: readonly string[]) =>
      onRows ? pivotCellKey(np, op) : pivotCellKey(op, np);
    const vals = defs.map((d, vi) => {
      if (NON_ADDITIVE_AGGREGATES.has(d.aggregate)) {
        (errors[keyOf(node.path, o.path)] ??= {})[vi] = {
          kind: 'unsupported',
          records: [],
        };
        return undefined;
      }
      let missing = false;
      const v = evaluateExpression(ctx.ast, {
        ref: (name) => {
          const m = parent.children.find(
            (c) => c.key === name || c.label === name,
          );
          if (!m) {
            missing = true;
            return null;
          }
          used.add(m.key);
          const x = eff.get(keyOf(m.path, o.path))?.[vi];
          return x === undefined ? null : x;
        },
        functions: this.exprFunctions,
        limits: this.layout.expressionLimits ?? this.calcLimits,
      });
      if (missing) {
        const msg = `Calculated item "${item.name}" references a missing member`;
        if (!diagnostics.includes(msg)) diagnostics.push(msg);
        return undefined;
      }
      return v === null ? undefined : v;
    });
    if (!vals.some((x) => x !== undefined)) return;
    eff.set(keyOf(node.path, o.path), vals);
    if (item.includeInTotals) addToTotal(eff.get(keyOf(parent.path, o.path)), vals);
  }


  protected plainTree(node: LiveNode, names: readonly string[]): PivotAxisNode {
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


  protected sortedChildren(n: LiveNode): LiveNode[] {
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
}
