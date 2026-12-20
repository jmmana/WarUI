import type { TreeColumnDef } from './tree-columns.js';
import { TreeNode, nodeState, treeRead } from './tree-model.js';
import { type Spec, NAMES, registry, absent, isNum, orderKey } from './tree-rows-support.js';
import type { TreeAggregateFn, TreeAggregateResult, TreeAggregateContext } from './tree-rows-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreeRowsBase } from './tree-rows-base.js';

/** Aggregate calculation: functions, built-ins and explanations. */
export abstract class TreeRowsAggregateCalc extends TreeRowsBase {
  protected fresh(): void {
    const key = [
      this.grid.model.rev,
      this.version,
      this.grid.query.view() ? this.grid.query.filterActive() : 0,
      this.g.aggregateOnFiltered ? 1 : 0,
      this.g.aggregateSource ?? '',
      this.grid.columns?.length ?? 0,
    ].join(':');
    if (key !== this.cacheKey) {
      this.cacheKey = key;
      this.prevValues = new Map([...this.memo].map(([k, r]) => [k, r?.value]));
      this.flash.clear();
      this.memo.clear();
      this.numbers = undefined;
    }
  }

  /** Drops cached aggregates and recomputes them on the next draw. */
  refreshAggregates(): void {
    this.version++;
    this.cacheKey = '';
    this.grid.requestUpdate();
  }

  protected defOf(field: string): TreeColumnDef | undefined {
    return this.grid.colsUi.cols.leaves().find((l) => l.id === field)?.def;
  }

  isAggregateColumn(def: TreeColumnDef): boolean {
    const a = def.aggregate;
    return (
      !!a &&
      !Array.isArray(a) &&
      def.id !== this.grid.treeField &&
      def.field !== this.grid.treeField &&
      (def as { aggregateRollup?: boolean }).aggregateRollup !== false
    );
  }

  protected valueIn(def: TreeColumnDef, node: TreeNode): unknown {
    return this.grid.colsUi.cols.valueOf(def, nodeState(node).row);
  }

  protected resolve(
    spec: Spec,
    def: TreeColumnDef,
  ): {
    name: string;
    fn?: TreeAggregateFn | undefined;
  } {
    if (typeof spec === 'function')
      return { name: 'custom', fn: spec as TreeAggregateFn };
    if (NAMES[spec]) return { name: spec };
    const fn = registry.get(spec);
    if (fn) return { name: spec, fn };
    if (!this.warned.has(spec)) {
      this.warned.add(spec);
      devWarn(
        'war-tree-grid',
        `unknown aggregate "${spec}" on column "${def.id ?? def.field}"`,
        true,
      );
    }
    return { name: spec };
  }

  protected leavesOf(n: TreeNode, scope: string, own: boolean): TreeNode[] {
    const out: TreeNode[] = [];
    if (scope === 'children') out.push(...this.kids(n));
    else {
      const stack = [...this.kids(n)].reverse();
      while (stack.length) {
        const c = stack.pop()!;
        const k = this.kids(c);
        if (k.length) for (let i = k.length - 1; i >= 0; i--) stack.push(k[i]!);
        else out.push(c);
      }
    }
    if (own) out.unshift(n);
    return out;
  }

  /** Reduces already-collected rows with one aggregate. */
  reduce(
    spec: Spec,
    def: TreeColumnDef,
    nodes: TreeNode[],
    parent: TreeNode | undefined,
    values?: unknown[],
  ): TreeAggregateResult {
    const { name, fn } = this.resolve(spec, def);
    const vals = values ?? nodes.map((n) => this.valueIn(def, n));
    const inputs = nodes.map((n, i) => ({ id: n.id, value: vals[i] }));
    const nulls = vals.filter(absent).length;
    const res: TreeAggregateResult = {
      value: undefined,
      fn: name,
      count: nodes.length,
      nulls,
      inputs,
      source: 'client',
    };
    if (fn) {
      try {
        const ctx = Object.assign(
          nodes.map((n) => nodeState(n).row),
          { values: vals, nodes, parent, column: def },
        ) as unknown as TreeAggregateContext;
        res.value = fn(ctx);
        this.explainInto(res, def, vals, nodes, parent);
      } catch (error) {
        res.error = error instanceof Error ? error.message : String(error);
        console.error(`[war-tree-grid] aggregate "${name}" threw`, error);
      }
      return res;
    }
    this.explainInto(res, def, vals, nodes, parent);
    this.computeBuiltInAggregate(res, name, def, nodes, vals);
    return res;
  }


  /** Computes the built-in aggregates that need no custom function. */
  protected computeBuiltInAggregate(
    res: TreeAggregateResult,
    name: string,
    def: TreeColumnDef,
    nodes: TreeNode[],
    vals: unknown[],
  ): void {
    const present = vals.filter((v) => !absent(v));
    const nums = present.filter(isNum);
    const weightField = (def as { aggregateWeightField?: string })
      .aggregateWeightField;
    switch (name) {
      case 'count':
        res.value =
          (def as { countNulls?: boolean }).countNulls === false
            ? present.length
            : nodes.length;
        break;
      case 'sum':
        res.value = nums.reduce((a, b) => a + b, 0);
        break;
      case 'avg':
        if (weightField)
          res.value = this.weightedAverage(nodes, vals, weightField);
        else
          res.value = nums.length
            ? nums.reduce((a, b) => a + b, 0) / nums.length
            : undefined;
        break;
      case 'min':
      case 'max': {
        if (!present.length) break;
        const sign = name === 'min' ? 1 : -1;
        const strings = present.every((v) => typeof v === 'string');
        let best = present[0];
        for (const v of present) {
          const cmp = strings
            ? (v as string).localeCompare(best as string)
            : (orderKey(v) as number) - (orderKey(best) as number);
          if (cmp * sign < 0) best = v;
        }
        res.value = best;
        break;
      }
      default:
        break;
    }
  }


  /** Averages the values weighted by another numeric field of the rows. */
  protected weightedAverage(
    nodes: TreeNode[],
    vals: unknown[],
    weightField: string,
  ): number | undefined {
    let sw = 0;
    let sv = 0;
    for (let i = 0; i < nodes.length; i++) {
      const w = treeRead(nodeState(nodes[i]!).row, weightField);
      const v = vals[i];
      if (isNum(w) && w > 0 && isNum(v)) {
        sw += w;
        sv += v * w;
      }
    }
    return sw > 0 ? sv / sw : undefined;
  }


  protected explainInto(
    res: TreeAggregateResult,
    def: TreeColumnDef,
    values: unknown[],
    nodes: TreeNode[],
    parent: TreeNode | undefined,
  ): void {
    const explain = (def as { aggregateExplain?: (c: unknown) => string })
      .aggregateExplain;
    if (!explain) return;
    try {
      res.explain = explain({ values, nodes, parent, column: def });
    } catch {
      /* an explanation is optional */
    }
  }
}
