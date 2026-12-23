import { TreeNode, nodeState, type TreeRow } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';
import { type TemplateResult, html } from 'lit';
import type { TreeCellRuleContext, TreeRowRuleContext, TreeRowTemplateContext } from './tree-rows-types.js';
import { TreeRowsPins } from './tree-rows-pins.js';

/** Row paths, cell and row rules, and row templates. */
export abstract class TreeRowsRules extends TreeRowsPins {
  getRowPath(id: string): string {
    const node = this.grid.getNodeById(id);
    const o = this.g.rowNumbers;
    if (!node || !o || o.mode === 'none' || !o.mode) return '';
    this.fresh();
    const key = `${id}|${this.visible() ? 1 : 0}|${this.grid.query.filterActive()}|${this.grid.sortModel.length}|${o.mode}|${o.basis}`;
    this.numbers ??= new Map();
    const hit = this.numbers.get(key);
    if (hit !== undefined) return hit;
    const start = o.startAt ?? 1;
    const sep = o.separator ?? '.';
    let text: string;
    if (o.mode === 'flat') {
      const rows = this.grid.getRows().filter((r) => r.kind === 'node');
      const at = rows.findIndex((r) => r.node.id === id);
      text = at < 0 ? '' : String(at + start);
    } else {
      const parts: number[] = [];
      for (let n: TreeNode | undefined = node; n; n = n.parent)
        parts.unshift(this.siblings(n).indexOf(n) + start);
      text = parts.join(sep);
    }
    this.numbers.set(key, text);
    return text;
  }


  // ------------------------------------------------------------ rules/styles

  cellRules(
    def: TreeColumnDef,
    node: TreeNode,
    value: unknown,
    isAggregate: boolean,
    level: number,
  ): { cls: string; style: Record<string, string>; marks: TemplateResult[] } {
    const d = def as TreeColumnDef & {
      cellClassRules?: Record<string, (c: TreeCellRuleContext) => boolean>;
      cellStyle?: (
        c: TreeCellRuleContext,
      ) => Record<string, string> | undefined;
      cellRuleIndicators?: Record<string, { icon: string; label: string }>;
    };
    const out = {
      cls: '',
      style: {} as Record<string, string>,
      marks: [] as TemplateResult[],
    };
    if (!d.cellClassRules && !d.cellStyle) return out;
    const ctx: TreeCellRuleContext = {
      value,
      row: nodeState(node).row,
      node,
      isAggregate,
      level,
      column: def,
    };
    const classes: string[] = [];
    for (const [name, rule] of Object.entries(d.cellClassRules ?? {})) {
      let ok = false;
      try {
        ok = !!rule(ctx);
      } catch {
        ok = false;
      }
      if (!ok) continue;
      classes.push(name);
      const ind = d.cellRuleIndicators?.[name];
      if (ind)
        out.marks.push(
          html`<span class="rule-ind" role="img" aria-label=${ind.label}
            >${ind.icon}</span
          >`,
        );
    }
    out.cls = classes.join(' ');
    out.style = d.cellStyle?.(ctx) ?? {};
    return out;
  }

  rowRules(row: TreeRow): {
    cls: string;
    style: Record<string, string>;
    description: string | undefined;
  } {
    const g = this.g;
    const node = row.node;
    const ctx: TreeRowRuleContext = {
      row: nodeState(node).row,
      node,
      level: row.level - 1,
      isParent: nodeState(node).children.length > 0,
    };
    const cls: string[] = [];
    const lv = g.levelClasses;
    if (lv?.length) cls.push(lv[Math.min(ctx.level, lv.length - 1)] ?? '');
    for (const [name, rule] of Object.entries(g.rowClassRules ?? {}))
      if (rule(ctx)) cls.push(name);
    return {
      cls: cls.filter(Boolean).join(' '),
      style: g.rowStyle?.(ctx) ?? {},
      description: g.rowDescription?.(ctx),
    };
  }


  // --------------------------------------------------------------- templates

  templateFor(node: TreeNode, level: number): TemplateResult | undefined {
    const g = this.g;
    const t = g.rowTemplate;
    if (!t) return undefined;
    const rev = this.grid.model.rev;
    let key: string | undefined;
    if (typeof t === 'function') key = '';
    else if (g.rowTemplateSelector) {
      const c = this.tplCache.get(node);
      if (c && c.rev === rev) key = c.key;
      else {
        key = g.rowTemplateSelector(node);
        this.tplCache.set(node, { rev, key });
      }
    }
    if (key === undefined) return undefined;
    const aggregates: Record<string, unknown> = {};
    for (const l of this.grid.colsUi.cols.leaves()) {
      const r = this.aggregateOf(node, l.def);
      if (r) aggregates[l.id] = r.value;
    }
    const ctx: TreeRowTemplateContext = {
      row: nodeState(node).row,
      node,
      level,
      isParent: nodeState(node).children.length > 0,
      aggregates,
      ...(g.templateContext ?? {}),
    };
    return typeof t === 'function' ? t(ctx) : t[key]?.(ctx);
  }

  fullWidth(node: TreeNode): boolean {
    const f = this.g.fullWidthParentRows;
    return (
      nodeState(node).children.length > 0 &&
      (typeof f === 'function' ? f(node) : !!f)
    );
  }

  fullWidthContent(row: TreeRow): unknown {
    const node = row.node;
    const treeDef = this.grid.colsUi.cols
      .leaves()
      .find((l) => l.id === this.grid.treeField)?.def;
    const aggregates: Record<string, unknown> = {};
    for (const l of this.grid.colsUi.cols.leaves()) {
      const r = this.aggregateOf(node, l.def);
      if (r) aggregates[l.id] = this.render(l.def, r, node);
    }
    const ctx: TreeRowTemplateContext = {
      row: nodeState(node).row,
      node,
      level: row.level - 1,
      isParent: true,
      aggregates,
      ...(this.g.templateContext ?? {}),
    };
    if (this.g.fullWidthTemplate) return this.g.fullWidthTemplate(ctx);
    const label = treeDef
      ? this.grid.colsUi.cols.text(treeDef, nodeState(node).row)
      : node.id;
    return html`${label}${Object.values(aggregates).map(
      (v) => html` <span class="fw-agg">${v as TemplateResult}</span>`,
    )}`;
  }
}
