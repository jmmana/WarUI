import type { TableView } from './pivot-grid-table-view.js';
import { type TemplateResult, html, nothing } from 'lit';
import type { Col, RowItem } from './pivot-grid-row-columns.js';
import type { WarPivotGridHeaderContext } from './pivot-grid-state-types.js';
import { evaluateRules } from './pivot-rules.js';
import type { WarPivotGridCellRenderContext } from './pivot-grid-render-types.js';
import { PivotFilterModel } from './pivot-filter-model.js';
import { ChartBinding } from './pivot-chart.js';
import { PivotGridExportBase } from './pivot-grid-base-export.js';

/** Renders the column header, corner and body rows of the pivot table. */
export abstract class PivotGridTableHeadBase extends PivotGridExportBase {
  protected renderColumnHeader(view: TableView, d: number, i: number, j: number): TemplateResult {
    const { result, cols, depth } = view;
    const c = cols[i] as Col;
      const span = j - i;
      const ends = (cols[i] as Col).labels.length === d + 1;
      const node = c.trail[d];
      const expandable =
        !!node && node.children.length > 0 && c.kind !== 'subtotal';
      const open = !!node && this.isExpanded('columns', node.path);
      const keys = cols.slice(i, j).map((x) => this.colKey(x));
      const ctx: WarPivotGridHeaderContext = {
        label: c.labels[d] as string,
        path: node?.path ?? [],
        level: d,
        axis: 'columns',
        expanded: open,
        expandable,
        member: node?.label,
        depth: d,
        isExpanded: open,
        childCount: node?.children.length ?? 0,
        toggle: () => node && this.userToggle('columns', node),
      };
      const glyph = open ? '−' : '+';
        return html`<th
          role="columnheader"
          part="column-header"
          scope="col"
          colspan=${span}
          rowspan=${ends ? depth - d : 1}
          aria-expanded=${expandable ? String(open) : nothing}
          data-value-id=${result.values[c.vi]?.id ?? nothing}
          data-column-key=${this.colKey(c)}
          aria-sort=${ends ? (this.sortAria(c, result) ?? nothing) : nothing}
          @click=${(e: Event) => ends && this.headerSort(e, c, result)}
          tabindex=${this.allowValueFieldConfig ? '0' : nothing}
          @contextmenu=${(e: Event) => this.headerMenu(e, result.values[c.vi]?.id, 'columns', d)}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))
              this.headerMenu(e, result.values[c.vi]?.id, 'columns', d);
          }}
        >
          ${this.renderColumnToggle(c, d, node, open, ctx, glyph, expandable)}
          <span class="htext"
            >${node && c.kind !== 'subtotal' && c.kind !== 'grand' ? this.tpl(this.columnHeaderTemplate ?? this.columnHeaderRenderer, ctx, c.labels[d]) : c.labels[d]}</span
          >${this.renderColumnResize(c, d, ends, span, keys)}
        </th>`;
  }


  protected renderColumnToggle(c: Col, d: number, node: Col['trail'][number] | undefined, open: boolean, ctx: WarPivotGridHeaderContext, glyph: string, expandable: boolean): TemplateResult | typeof nothing {
              return expandable && node
                ? html`<button
                    class="toggle"
                    part="toggle"
                    type="button"
                    data-toggle="columns"
                    aria-label=${`${open ? 'Collapse' : 'Expand'} ${c.labels[d]}`}
                    @click=${() => this.userToggle('columns', node)}
                  >
                    ${this.tpl(this.expandToggleTemplate, ctx, glyph)}
                  </button>`
                : nothing;
  }


  protected renderColumnResize(c: Col, d: number, ends: boolean, span: number, keys: string[]): TemplateResult | typeof nothing {
              return this.resizableColumns && (ends || span > 1)
                ? html`<span
                    class="resize-handle"
                    role="separator"
                    aria-orientation="vertical"
                    aria-label=${`Resize ${c.labels[d]}`}
                    aria-valuenow=${this.widthOf(keys[keys.length - 1] as string) ?? 120}
                    aria-valuemin=${this.minColumnWidth}
                    aria-valuemax=${this.maxColumnWidth}
                    tabindex="0"
                    data-resize=${keys[keys.length - 1]}
                    @pointerdown=${(e: PointerEvent) => this.beginResize(e, keys)}
                    @pointermove=${(e: PointerEvent) => this.moveResize(e)}
                    @pointerup=${() => this.endResize()}
                    @dblclick=${() => keys.forEach((k) => this.autoSizeColumn(k))}
                    @keydown=${(e: KeyboardEvent) => this.resizeKey(e, keys)}
                  ></span>`
                : nothing;
  }


  protected renderCornerCells(view: TableView): TemplateResult {
    const { result, rows, depth, frozen, captions } = view;
              return html`${captions.map(
                  (cap, ci) =>
                    html`<th
                      role="columnheader"
                      rowspan=${depth}
                      class="corner"
                      data-column-key=${`rowheader:${ci}`}
                      data-frozen=${ci < frozen ? String(ci) : nothing}
                      ?data-shadow=${this.frozenShadow && ci === frozen - 1}
                    >
                      ${this.cornerRenderer ? this.safeCorner(captions, cap) : cap}${
                        this.resizableColumns
                          ? html`<span
                              class="resize-handle"
                              role="separator"
                              aria-orientation="vertical"
                              aria-label=${`Resize ${cap}`}
                              aria-valuenow=${this.widthOf(`rowheader:${ci}`) ?? 128}
                              tabindex="0"
                              data-resize=${`rowheader:${ci}`}
                              @pointerdown=${(e: PointerEvent) => this.beginResize(e, [`rowheader:${ci}`])}
                              @pointermove=${(e: PointerEvent) => this.moveResize(e)}
                              @pointerup=${() => this.endResize()}
                              @dblclick=${() => this.autoSizeColumn(`rowheader:${ci}`)}
                              @keydown=${(e: KeyboardEvent) => this.resizeKey(e, [`rowheader:${ci}`])}
                            ></span>`
                          : nothing
                      }
                    </th>`,
                )}
                ${
                  this.valuesPlacement === 'rows' && result.values.length
                    ? html`<th
                        role="columnheader"
                        rowspan=${depth}
                        class="corner"
                      >
                        Values
                      </th>`
                    : nothing
                }`;
  }


  protected renderScroller(view: TableView, headRows: TemplateResult[], run: ReturnType<typeof evaluateRules> | undefined, live: Map<string, WarPivotGridCellRenderContext>, sized: string | undefined): TemplateResult {
    const { allCols, allRows, depth } = view;
    return html`<div
      class="scroller"
      @scroll=${(e: Event) => this.onScrollV(e)}
      @click=${() => {
        if (this.levelMenu) this.levelMenu = undefined;
      }}
    >
      <table
        role="grid"
        data-form=${this.layoutForm}
        data-freeze-head=${this.freezeColumnHeaders ? '' : nothing}
        data-wrap=${this.wrapHeaderText ? '' : nothing}
        data-fixed-header=${this.autoHeaderHeight ? nothing : ''}
        data-sized=${sized ?? nothing}
        data-repeat-style=${this.repeatItemLabels ? this.repeatItemLabelsStyle : nothing}
        aria-label=${this.labelledBy ? nothing : this.label}
        aria-labelledby=${this.labelledBy ?? nothing}
        aria-busy=${String(this.loading)}
        aria-rowcount=${allRows.length + depth}
        aria-colcount=${allCols.length + 1}
        data-virtual=${this.rowVirtualization || this.columnVirtualization ? '' : nothing}
      >
          ${this.renderColgroup(view)}
        <thead role="rowgroup">
          ${headRows}
        </thead>
        <tbody role="rowgroup">
        ${this.renderBodyRows(view, run, live)}
        </tbody>
      </table>
      ${this.settleCells(live)}${this.renderFeature('levelMenu')}
    </div>`;
  }


  protected renderColgroup(view: TableView): TemplateResult {
    const { result, cols, rows, K } = view;
        return html`<colgroup>
          ${Array.from({ length: K }, (_u, i) => {
            const w = this.widthOf(`rowheader:${i}`);
            return html`<col width=${w ?? nothing} />`;
          })}${this.valuesPlacement === 'rows' && result.values.length ? html`<col />` : nothing}${cols.map(
            (c) => {
              const w = this.widthOf(this.colKey(c));
              return html`<col width=${w ?? nothing} />`;
            },
          )}
        </colgroup>`;
  }


  protected renderBodyRows(view: TableView, run: ReturnType<typeof evaluateRules> | undefined, live: Map<string, WarPivotGridCellRenderContext>): TemplateResult {
    const { win, rows } = view;
    return html`
          ${
            win.topPx > 0
              ? html`<tr
                  class="vspacer"
                  data-edge="top"
                  aria-hidden="true"
                  data-px=${win.topPx}
                >
                  <td colspan="999"></td>
                </tr>`
              : nothing
          }${rows.map((r, ri) => this.renderBodyRow(view, r, ri, run, live))}${
            win.bottomPx > 0
              ? html`<tr
                  class="vspacer"
                  data-edge="bottom"
                  aria-hidden="true"
                  data-px=${win.bottomPx}
                >
                  <td colspan="999"></td>
                </tr>`
              : nothing
          }
    `;
  }
}
