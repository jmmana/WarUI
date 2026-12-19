import type { TreeLeaf, TreeColumns } from './tree-columns.js';
import { cssomStyle } from '../../base/cssom-style.js';
import { type TemplateResult, html, nothing } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { TreeGridRender } from './tree-grid-render.js';

/** Header rows, header cells and column pinning styles. */
export abstract class TreeGridHeader extends TreeGridRender {
  protected pinStyle(
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    index: number,
  ): { cls: string; style: Record<string, string> } {
    const cols = this.colsUi.cols;
    const side = cols.pinOf(leaves[index]!.id);
    if (!side) return { cls: '', style: {} };
    let offset = 0;
    const range =
      side === 'left'
        ? leaves.slice(0, index)
        : leaves.slice(index + 1).reverse();
    for (const l of range)
      if (cols.pinOf(l.id) === side) offset += widths.get(l.id) ?? 0;
    const edge =
      side === 'left'
        ? cols.pinOf(leaves[index + 1]?.id ?? '') !== 'left'
        : cols.pinOf(leaves[index - 1]?.id ?? '') !== 'right';
    return {
      cls: `pinned pinned-${side}${edge ? ' pinned-edge' : ''}`,
      style: {
        [side === 'left' ? 'inset-inline-start' : 'inset-inline-end']:
          `${offset}px`,
      },
    };
  }

  /** Renders one header row: group cells and the leaf cells at this depth. */
  protected renderHeaderRow(
    r: number,
    rowsCount: number,
    h: {
      leaves: readonly TreeLeaf[];
      widths: Map<string, number>;
      cells: ReturnType<TreeColumns['groupCells']>['cells'];
      rowStyle: ReturnType<typeof cssomStyle>;
    },
  ): TemplateResult {
    const { leaves, widths } = h;
    const groups = h.cells.filter((c) => c.depth === r);
    const own = leaves
      .map((l, i) => ({ l, i }))
      .filter(({ l }) => l.path.length === r);
    return html`<div
      class="hrow"
      role="row"
      aria-rowindex=${r + 1}
      style=${h.rowStyle}
    >
      ${groups.map((g) => this.renderGroupCell(g, r))}
      ${own
        .filter(({ i }) => !this.colKeep || this.colKeep.has(i))
        .map(({ l, i }) =>
          this.renderHeaderCell(l, i, leaves, widths, r, rowsCount),
        )}
    </div>`;
  }

  protected renderHeader(
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
  ): TemplateResult {
    const ui = this.colsUi;
    const { cells, depth } = ui.cols.groupCells(widths);
    const rowsCount = depth + 1;
    const headH = this.headerRowHeight;
    const rowStyle = cssomStyle({
      '--_head-h': typeof headH === 'number' ? `${headH}px` : undefined,
    });
    const rowsOut: TemplateResult[] = [];
    for (let r = 0; r < rowsCount; r++)
      rowsOut.push(
        this.renderHeaderRow(r, rowsCount, { leaves, widths, cells, rowStyle }),
      );
    return html`<div
      class="head ${headH === 'auto' ? 'auto' : ''}"
      role="rowgroup"
      part="header"
      @pointerdown=${ui.onPointerDown}
      @pointermove=${ui.onPointerMove}
      @pointerup=${ui.onPointerUp}
      @keydown=${ui.onKeyDown}
      @dblclick=${ui.onDblClick}
    >
      ${rowsOut}
      ${
        this.filterRow
          ? this.queryUi.renderFilterRow(
              leaves,
              (i) => this.pinStyle(leaves, widths, i),
              rowsCount + 1,
            )
          : nothing
      }
    </div>`;
  }

  protected renderGroupCell(
    g: ReturnType<TreeColumns['groupCells']>['cells'][number],
    row: number,
  ): TemplateResult {
    const ui = this.colsUi;
    const collapsed = ui.cols.collapsed.has(g.id);
    return html`<div
      class="hcell group ${g.def.headerClass ?? ''}"
      role="columnheader"
      data-col=${g.id}
      data-group
      tabindex="0"
      aria-colspan=${g.span}
      aria-expanded=${g.def.collapsible ? String(!collapsed) : nothing}
      style=${cssomStyle({
        'grid-column': `${g.start + 1} / span ${g.span}`,
        'grid-row': String(row + 1),
      })}
    >
      <span class="label">${g.def.header ?? g.id}</span>
      ${
        g.def.collapsible
          ? html`<button
              type="button"
              class="group-toggle"
              data-group-toggle=${g.id}
              aria-label=${this.getMessage(collapsed ? 'expandGroup' : 'collapseGroup')}
              @click=${() => ui.cols.toggleGroup(g.id)}
            >
              ${collapsed ? '+' : '-'}
            </button>`
          : nothing
      }
    </div>`;
  }

  /** Renders the checkbox, label, sort mark and menu button of a header cell. */
  protected renderHeaderLabel(
    leaf: TreeLeaf,
    def: ReturnType<TreeColumns['resolved']>,
    content: unknown,
  ): TemplateResult {
    const name = typeof def.header === 'string' ? def.header : leaf.id;
    return html`${leaf.id === this.treeField ? this.selection.headerCheckbox() : nothing}<span
        class="label"
        >${content}</span
      >
      ${this.queryUi.renderSortMark(leaf.id)}${
        this.menu.columnMenuEnabled
          ? this.menu.renderButton(leaf.id, name)
          : this.queryUi.renderMenuButton(leaf.id, name)
      }`;
  }

  /** Header key: the column menu handles it first, then the query UI. */
  protected onHeaderCellKey(e: KeyboardEvent, id: string): void {
    if (!this.menu.onHeaderKey(e, id)) this.queryUi.onHeaderKey(e, id);
  }

  /** Header content: the column template output, or its text on error. */
  protected headerContent(
    leaf: TreeLeaf,
    def: ReturnType<TreeColumns['resolved']>,
  ): unknown {
    if (!def.headerTemplate) return def.header ?? leaf.id;
    try {
      return def.headerTemplate({
        column: leaf.def,
        sort: this.sortModel.find(
          (s) => (s as { colId?: string }).colId === leaf.id,
        ),
        filter: this.filterModel,
        groupPath: leaf.path,
        ...this.intl.templateContext(),
      });
    } catch (error) {
      devWarn(
        'war-tree-grid',
        `header template of "${leaf.id}" threw: ${String(error)}`,
        true,
      );
      return def.header ?? leaf.id;
    }
  }

  /** Renders the column resize separator, or nothing when not resizable. */
  protected renderResizeHandle(
    leaf: TreeLeaf,
    def: ReturnType<TreeColumns['resolved']>,
    width: number,
  ): TemplateResult | typeof nothing {
    if (def.resizable === false || this.resizable === false) return nothing;
    return html`<span
      class="resize"
      role="separator"
      aria-orientation="vertical"
      aria-label=${this.getMessage('resizeColumn', { column: def.header ?? leaf.id })}
      aria-valuenow=${Math.round(width)}
      aria-valuemin=${this.colsUi.cols.minOf(def)}
      tabindex="0"
      data-resize=${leaf.id}
    ></span>`;
  }

  protected renderHeaderCell(
    leaf: TreeLeaf,
    index: number,
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    row: number,
    rows: number,
  ): TemplateResult {
    const ui = this.colsUi;
    const def = ui.cols.resolved(leaf.def);
    const pin = this.pinStyle(leaves, widths, index);
    const content = this.headerContent(leaf, def);
    const width = widths.get(leaf.id) ?? 0;
    const target = ui.dropTarget === leaf.id;
    const qa = this.queryUi.headerAttrs(
      leaf.id,
      typeof def.header === 'string' ? def.header : leaf.id,
    );
    return html`<div
      class="hcell ${pin.cls} ${def.headerClass ?? ''} ${target ? 'drop' : ''}"
      role="columnheader"
      part="header-cell"
      data-col=${leaf.id}
      data-align=${ui.cols.alignOf(leaf.def)}
      tabindex="0"
      title=${def.headerTooltip ?? nothing}
      aria-sort=${qa.ariaSort ?? nothing}
      aria-label=${qa.name ?? nothing}
      aria-description=${qa.description ?? this.rowx.headerDescription(leaf.def) ?? nothing}
      data-sortable=${qa.sortable ? '' : nothing}
      @click=${(e: MouseEvent) => this.queryUi.onHeaderClick(e, leaf.id)}
      @keydown=${(e: KeyboardEvent) => this.onHeaderCellKey(e, leaf.id)}
      aria-colindex=${index + 1}
      style=${cssomStyle({
        'grid-column': String(index + 1),
        'grid-row': `${row + 1} / span ${rows - row}`,
        ...pin.style,
      })}
    >
      ${this.renderHeaderLabel(leaf, def, content)}
      ${this.renderResizeHandle(leaf, def, width)}
    </div>`;
  }

  protected footCell(
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    i: number,
    content: unknown,
    header?: string,
  ): TemplateResult {
    const l = leaves[i]!;
    const pin = this.pinStyle(leaves, widths, i);
    return html`<div
      class="fcell ${pin.cls}"
      role=${header ? 'rowheader' : 'gridcell'}
      scope=${header ? 'row' : nothing}
      data-col=${l.id}
      data-align=${this.colsUi.cols.alignOf(l.def)}
      style=${cssomStyle(pin.style)}
    >
      ${content}
    </div>`;
  }
}
