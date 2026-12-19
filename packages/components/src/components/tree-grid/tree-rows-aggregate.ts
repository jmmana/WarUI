import { TreeNode, nodeState, treeRead } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';
import type { TreeAggregateResult, TreeAggregateInfo } from './tree-rows-types.js';
import { type Spec, isNum, absent, NAMES } from './tree-rows-support.js';
import { html, nothing } from 'lit';
import { TreeRowsAggregateCalc } from './tree-rows-aggregate-calc.js';

/** Aggregate results, server comparison and rendering. */
export abstract class TreeRowsAggregate extends TreeRowsAggregateCalc {
  protected isLazy(n: TreeNode): boolean {
    return (
      this.grid.model.isExpandable(n) &&
      nodeState(n).children.length === 0 &&
      nodeState(n).loadState !== 'loaded'
    );
  }

  protected serverValue(n: TreeNode, field: string): unknown {
    const agg = treeRead(nodeState(n).row, 'aggregates');
    return agg && typeof agg === 'object'
      ? (agg as Record<string, unknown>)[field]
      : undefined;
  }

  /** The rollup of one parent in one column, or undefined for plain cells. */
  aggregateOf(
    node: TreeNode,
    def: TreeColumnDef,
  ): TreeAggregateResult | undefined {
    if (!this.isAggregateColumn(def)) return undefined;
    const field = def.id ?? def.field ?? '';
    const real = nodeState(node).children.length > 0;
    const source = this.g.aggregateSource ?? 'client';
    const server = this.serverValue(node, field);
    const lazy = this.isLazy(node);
    if (!real && !(lazy && server !== undefined && source !== 'client'))
      return undefined;
    this.fresh();
    const key = `${node.id}\u0000${field}`;
    if (this.memo.has(key)) return this.memo.get(key);
    let res: TreeAggregateResult;
    if (!real || source === 'server') {
      res = {
        value: server,
        fn: this.resolve(def.aggregate as Spec, def).name,
        count: 0,
        nulls: 0,
        inputs: [],
        source: 'server',
        stale: nodeState(node).loadState === 'loading',
      };
      if (real && server === undefined) res = this.client(node, def);
    } else {
      res = this.client(node, def);
      this.reportAggregateMismatch(source, server, res, key, node, field);
    }
    this.memo.set(key, res);
    if (this.prevValues.has(key) && this.prevValues.get(key) !== res.value)
      this.flash.add(node.id);
    return res;
  }

  /** Compares the client and server aggregate and reports a mismatch. */
  protected reportAggregateMismatch(
    source: string,
    server: unknown,
    res: TreeAggregateResult,
    key: string,
    node: TreeNode,
    field: string,
  ) {
    if (source === 'auto' && server !== undefined) {
      const tol = this.g.aggregateTolerance ?? 0;
      const a = res.value;
      const differs =
        isNum(a) && isNum(server) ? Math.abs(a - server) > tol : a !== server;
      if (differs) {
        res.mismatch = { client: a, server };
        const mk = `${key}\u0000${String(a)}\u0000${JSON.stringify(server)}`;
        if (!this.mismatchSeen.has(mk)) {
          this.mismatchSeen.add(mk);
          queueMicrotask(() =>
            this.fire('aggregate-mismatch', {
              id: node.id,
              field,
              client: a,
              server,
            }),
          );
          (
            this.g as unknown as {
              onAggregateMismatch?: (d: unknown) => void;
            }
          ).onAggregateMismatch?.({ id: node.id, field, client: a, server });
        }
      }
    }
  }


  protected client(node: TreeNode, def: TreeColumnDef): TreeAggregateResult {
    const d = def as TreeColumnDef & {
      aggregateScope?: 'leaves' | 'children';
      includeParentOwnValue?: boolean;
    };
    const scope = d.aggregateScope ?? 'leaves';
    const nodes = this.leavesOf(node, scope, !!d.includeParentOwnValue);
    let values: unknown[] | undefined;
    if (scope === 'children') {
      values = nodes.map((c) =>
        c === node || !this.kids(c).length
          ? this.valueIn(def, c)
          : this.aggregateOf(c, def)?.value,
      );
    }
    return this.reduce(d.aggregate as Spec, def, nodes, node, values);
  }

  getAggregateValue(id: string, field: string): unknown {
    const node = this.grid.getNodeById(id);
    const def = this.defOf(field);
    if (!node || !def) return undefined;
    return this.aggregateOf(node, def)?.value;
  }

  getAggregateInfo(id: string, field: string): TreeAggregateInfo | undefined {
    const node = this.grid.getNodeById(id);
    const def = this.defOf(field);
    const r = node && def ? this.aggregateOf(node, def) : undefined;
    if (!r) return undefined;
    const n = this.g.aggregateTooltip?.topN ?? 3;
    const top = r.inputs
      .filter((i) => !absent(i.value))
      .sort(
        (a, b) =>
          (isNum(b.value) ? b.value : 0) - (isNum(a.value) ? a.value : 0),
      )
      .slice(0, n);
    return {
      fn: r.fn,
      value: r.value,
      count: r.count,
      nulls: r.nulls,
      top,
      formula: `${r.fn}(${field})`,
      source: r.source,
      ...(r.explain ? { explain: r.explain } : {}),
    };
  }

  describe(def: TreeColumnDef, r: TreeAggregateResult): string {
    const label = NAMES[r.fn]?.[0] ?? r.fn;
    return r.source === 'server'
      ? `${label} from the server`
      : `${label} of ${r.count} descendants`;
  }

  headerDescription(def: TreeColumnDef): string | undefined {
    if (!this.isAggregateColumn(def)) return undefined;
    const a = def.aggregate;
    const name = typeof a === 'string' ? a : 'custom';
    const word = NAMES[name]?.[1] ?? name;
    return `${def.header ?? def.id ?? def.field ?? ''}, ${word}`;
  }

  /** The text or template of an aggregate cell. */
  render(def: TreeColumnDef, r: TreeAggregateResult, node: TreeNode): unknown {
    if (r.error)
      return html`<span
        class="agg-error"
        role="img"
        aria-label="Aggregate error"
        >!</span
      >`;
    const d = def as TreeColumnDef & {
      aggregateFormatter?: (v: unknown, c: unknown) => unknown;
    };
    let body: unknown;
    if (d.aggregateFormatter)
      body = d.aggregateFormatter(r.value, { column: def, node, result: r });
    else if (absent(r.value)) body = '';
    else
      body = this.grid.colsUi.cols.text(
        { ...def, valueGetter: () => r.value },
        {},
      );
    if (typeof body === 'object' && body !== null && !('_$litType$' in body))
      body = JSON.stringify(body);
    const mode = this.g.aggregateLabelMode ?? 'none';
    const mark = r.mismatch
      ? html`<span class="agg-warn" role="img" aria-label="Server total differs"
          >⚠</span
        >`
      : nothing;
    const prefix =
      mode === 'prefix' && !absent(r.value)
        ? html`<span class="agg-prefix" aria-hidden="true"
            >${NAMES[r.fn]?.[2] ?? r.fn}
          </span>`
        : nothing;
    return html`${prefix}${body}${mark}`;
  }

  aggregateClasses(def: TreeColumnDef): string {
    return `agg ${(def as { aggregateCellClass?: string }).aggregateCellClass ?? ''}`;
  }
}
