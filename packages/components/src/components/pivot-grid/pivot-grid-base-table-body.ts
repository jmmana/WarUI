import type { TableView } from './pivot-grid-table-view.js';
import type { RowItem, Col } from './pivot-grid-row-columns.js';
import { evaluateRules } from './pivot-rules.js';
import type { WarPivotGridCellRenderContext } from './pivot-grid-render-types.js';
import { type TemplateResult, html, nothing } from 'lit';
import { pivotPathKey, pivotCellKey } from './pivot-engine.js';
import type { WarPivotGridCellKind } from './pivot-format.js';
import { type PivotHeaderCell, formAt } from './pivot-view.js';
import type { WarPivotGridHeaderContext } from './pivot-grid-state-types.js';
import { PivotFilterModel } from './pivot-filter-model.js';
import { ChartBinding } from './pivot-chart.js';
import { PivotGridTableHeadBase } from './pivot-grid-base-table-head.js';

/** Renders the value cells and row headers of the pivot table. */
export abstract class PivotGridTableBodyBase extends PivotGridTableHeadBase {
  protected renderBodyRow(view: TableView, r: RowItem, ri: number, run: ReturnType<typeof evaluateRules> | undefined, live: Map<string, WarPivotGridCellRenderContext>): TemplateResult {
    const { result, win, cols, depth } = view;
    const node = r.node;
    const li = win.r.first + ri;
    this.drawn[li] = [];
    this.drawnRows[li] = { path: node.path, kind: r.kind };
    return html`<tr
        role="row"
        data-li=${li}
        aria-rowindex=${this.rowVirtualization ? li + depth + 1 : nothing}
        data-key=${pivotPathKey(node.path) || 'grand'}
        data-kind=${r.line.kind}
        data-pinned=${r.kind === 'grand' && this.pinGrandTotal ? this.rowGrandTotal : nothing}
      >
        ${this.rowCells(r, (row, c, ci) => this.renderRowHeaderCell(view, row, c, ci))}
        ${this.renderValueRowHeader(view, r)}${cols.map((c) => this.renderValueCell(view, r, c, li, run, live))}
      </tr>
      ${this.renderBranch(r, cols, result)}`;
  }


  protected renderValueRowHeader(view: TableView, r: RowItem): TemplateResult | typeof nothing {
    const { result, rows } = view;
                  return this.valuesPlacement === 'rows' && result.values.length
                    ? html`<th
                        role="rowheader"
                        scope="row"
                        class="value-header"
                      >
                        ${result.values[r.vi]?.caption}
                      </th>`
                    : nothing;
  }


  protected computeValueCell(view: TableView, r: RowItem, c: Col, li: number, run: ReturnType<typeof evaluateRules> | undefined) {
    const { result, rows } = view;
    const node = r.node;
          const vi = this.valuesPlacement === 'rows' ? r.vi : c.vi;
          const key = pivotCellKey(node.path, c.node.path);
          const v = r.line.values ? result.cells[key]?.[vi] : undefined;
          const err = r.line.values
            ? result.errors?.[key]?.[vi]
            : undefined;
          const state = !r.line.values
            ? 'parent'
            : err
              ? err.kind
              : !(key in result.cells)
                ? 'no-data'
                : v === undefined || v === null
                  ? 'empty'
                  : 'value';
          const hasCols = this.columns.length > 0;
          const kind: WarPivotGridCellKind =
            r.kind === 'grand' || (hasCols && c.kind === 'grand')
              ? 'grandTotal'
              : r.kind === 'subtotal' ||
                  (hasCols && c.kind === 'subtotal')
                ? 'subtotal'
                : 'value';
          const cctx = this.cellContext(
            v,
            vi,
            kind,
            node.path,
            c.node.path,
          );
          const dl = (this.drawn[li] ??= []);
          const ckey = `${pivotPathKey(node.path)}\u0001${this.colKey(c)}\u0001${vi}`;
          const fxc = run?.effects.get(ckey);
          const text = err
            ? err.kind === 'error'
              ? this.errorCellText
              : 'n/a'
            : this.fmt(v, vi, kind, cctx, state);
    return { node, vi, v, err, state, kind, cctx, ckey, fxc, text, dl };
  }


  protected renderValueCell(view: TableView, r: RowItem, c: Col, li: number, run: ReturnType<typeof evaluateRules> | undefined, live: Map<string, WarPivotGridCellRenderContext>): TemplateResult {
    const { result } = view;
    const { node, vi, v, err, state, kind, cctx, ckey, fxc, text, dl } = this.computeValueCell(view, r, c, li, run);
          return html`<td
            role="gridcell"
            part="cell"
            data-kind=${r.kind === 'grand' || c.kind === 'grand' ? 'grand' : 'cell'}
            data-cell-kind=${kind}
            class=${[this.cellClasses(kind, state, vi), ...(fxc?.classes ?? []), this.patternClass(fxc), fxc?.bar ? 'has-bar' : '', fxc?.icon ? 'has-icon' : ''].filter(Boolean).join(' ') || nothing}
            data-cf=${fxc ? ckey : nothing}
            data-rules=${fxc?.ruleIds.join(' ') || nothing}
            title=${this.fullText(v, vi, kind) ?? nothing}
            data-measure=${result.values[vi]?.caption ?? nothing}
            data-aggregate=${result.values[vi]?.aggregate ?? nothing}
            data-state=${state}
            data-empty=${state === 'no-data' ? 'no-data' : v === undefined || v === null ? 'null' : nothing}
            aria-invalid=${err?.kind === 'error' ? 'true' : nothing}
            aria-description=${!r.line.values ? nothing : this.announce(fxc) ? `${this.describeCell(result, r, c, vi)}, ${this.announce(fxc)}` : this.isAccountingNegative(v, vi, kind, cctx) ? `negative, ${this.describeCell(result, r, c, vi)}` : err ? (err.kind === 'error' ? 'Error in value' : 'Not supported') : state === 'no-data' ? `no data, ${this.describeCell(result, r, c, vi)}` : this.describeCell(result, r, c, vi)}
          >
            ${(dl.push({ raw: v, text, rowPath: node.path, colPath: c.node.path, vi, kind, state }), '')}${this.cellBody(text, cctx, err ? undefined : fxc, live, ckey, state)}
          </td>`;
  }


  protected renderRowHeaderCell(view: TableView, r: RowItem, c: PivotHeaderCell, ci: number): TemplateResult {
    const { rows, depth, opts, frozen } = view;
    const node = c.node;
    const expandable =
      c.toggle && !!node && node.children.length > 0 && r.kind !== 'grand';
    const open = !!node && this.isExpanded('rows', node.path);
    const ctx = this.rowHeaderContext(c, node, open, expandable);
    const isTotal = !!node && c.text !== node.label && r.kind !== 'grand';
    const body: unknown =
      isTotal && this.subtotalRowTemplate
        ? this.subtotalRowTemplate(ctx)
        : !isTotal && node && r.kind !== 'grand' && !c.blank
          ? this.tpl(
              this.rowHeaderTemplate ?? this.rowHeaderRenderer,
              ctx,
              c.text,
            )
          : c.text;
    return html`<th
      role="rowheader"
      part="row-header"
      scope="row"
      rowspan=${c.rowspan > 1 ? c.rowspan : nothing}
      colspan=${c.colspan > 1 ? c.colspan : nothing}
      data-depth=${
        formAt(opts, c.depth) === 'compact' && !c.blank
          ? Math.min(10, Math.max(0, c.depth))
          : 0
      }
      data-kind=${r.kind}
      @contextmenu=${(e: Event) => this.openLevelMenu(e, 'rows', c.depth)}
      ?data-blank=${c.blank}
      data-frozen=${ci < frozen ? String(ci) : nothing}
      ?data-shadow=${this.frozenShadow && ci === frozen - 1}
      aria-expanded=${expandable ? String(open) : nothing}
    >
      <span class="label"
        >${this.renderRowToggle(node, open, ctx, expandable)}${
          node?.calculated && !c.blank
            ? html`<span class="calc-mark" aria-hidden="true">ƒ</span
                ><span class="live">calculated item</span>`
            : nothing
        }${body}</span
      >
    </th>`;
  }


  protected rowHeaderContext(c: PivotHeaderCell, node: PivotHeaderCell['node'], open: boolean, expandable: boolean): WarPivotGridHeaderContext {
    return {
      label: c.text,
      path: node?.path ?? [],
      level: c.depth,
      axis: 'rows',
      expanded: open,
      expandable,
      member: node?.label,
      depth: c.depth,
      isExpanded: open,
      childCount: node?.children.length ?? 0,
      toggle: () => node && this.userToggle('rows', node),
    };
  }


  protected renderRowToggle(node: PivotHeaderCell['node'], open: boolean, ctx: WarPivotGridHeaderContext, expandable: boolean): TemplateResult | typeof nothing {
        return expandable && node
          ? html`<button
              class="toggle"
              part="toggle"
              type="button"
              data-toggle="rows"
              aria-label=${`${open ? 'Collapse' : 'Expand'} ${node.label}`}
              @click=${() => this.userToggle('rows', node)}
            >
              ${this.tpl(this.expandToggleTemplate, ctx, open ? '−' : '+')}
            </button>`
          : nothing;
  }
}
