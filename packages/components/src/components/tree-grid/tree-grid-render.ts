import { type TemplateResult, html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import type { RenderPlan } from './tree-grid-types.js';
import { repeat } from 'lit/directives/repeat.js';
import { TreeGridColumnsApi } from './tree-grid-columns-api.js';

/** Update hooks and the render of the grid body. */
export abstract class TreeGridRender extends TreeGridColumnsApi {
  protected override firstUpdated(): void {
    this.colsUi.firstRender();
  }

  protected override updated(): void {
    this.colsUi.measure();
    this.colsUi.maybeAutoSizeOnLoad();
    this.query.afterUpdate();
    this.editUi.afterUpdate();
    this.rowx.afterUpdate();
    this.scale.afterUpdate();
    this.server.endRender();
    this.server.autoLoadMore();
    this.viewState.afterUpdate();
    this.a11y.update();
    this.a11y.afterUpdate();
    this.intl.afterUpdate();
    this.apiState.afterUpdate();
    this.menu.afterUpdate();
    this.toolbarUi?.afterUpdate();
    this.statusUi?.afterUpdate();
    this.platform.afterUpdate();
  }

  protected override render(): TemplateResult {
    const p = this.planRender();
    const ui = this.colsUi;
    const density = ui.densityPreset();
    return html`
      ${this.renderFeature('toolbar', 'top')}${this.queryUi.renderSearch()}
      <div
        class="scroller"
        part="scroller"
        dir=${this.layoutDirection ?? nothing}
        lang=${this.intl.locale}
        style=${cssomStyle({
          '--war-grid-row-height': `${ui.baseRowHeight}px`,
          '--war-grid-cell-padding': density
            ? `${density.cellPadding}px`
            : undefined,
          '--_target': density ? `${density.target}px` : undefined,
        })}
        data-scrolled=${
          ui.scrolledX && this.pinnedShadow !== false ? 'true' : nothing
        }
        @scroll=${this.onScroll}
      >
        ${this.renderGrid(p)}
        ${this.rowx.renderTip()}${this.server.renderOverlay()}
        ${ui.chooserOpen ? this.renderChooser() : nothing}
        ${this.queryUi.renderMenu(p.leaves, p.widths)}${this.menu.render()}
      </div>
      ${this.renderFeature('status')}${this.renderFeature('toolbar', 'bottom')}${this.dnd.renderPreview()}${this.dnd.renderLive()}${this.editUi.renderBar()}${this.selection.renderSummary()}${this.selection.renderPager()}${this.queryUi.renderLive()}${this.selection.renderLive()}${this.rowx.renderLive()}${this.io.renderLive()}${this.a11y.renderLive()}${this.a11y.renderHelp()}
    `;
  }

  /** Computes the visible window, columns and pinned rows for one render. */
  protected planRender(): RenderPlan {
    this.server.beginRender();
    const allRows = this.server.infinite
      ? this.server.infiniteRows()
      : this.getRows();
    const rows = this.scale.pageRows(allRows);
    const ui = this.colsUi;
    const { widths } = ui.layout();
    const leaves = ui.cols.leaves();
    const total = leaves.reduce((a, l) => a + (widths.get(l.id) ?? 0), 0);
    const heights = ui.heights(rows);
    const { first, last } = this.scale.window(rows, heights, this.bodyScroll);
    this.scale.note(first, last, heights.total);
    this.server.requestWindow(first, last);
    const sticky = this.scale.stickyRows(rows, this.bodyScroll, heights);
    this.colKeep = this.scale.columnWindow(
      leaves,
      widths,
      this.colsUi.scrollLeft,
    );
    const shown = rows.slice(first, last);
    this.expansion.rendered(rows);
    this.rowx.prepare(rows, leaves);
    const pinTop = this.rowx.pinnedRows('top');
    const pinBottom = this.rowx.pinnedRows('bottom');
    const rowBase = 2 + (this.filterRow ? 1 : 0);
    this.requestRanges(shown);
    return {
      rows,
      leaves,
      widths,
      total,
      heights,
      first,
      last,
      shown,
      sticky,
      pinTop,
      pinBottom,
      rowBase,
    };
  }

  /** Renders the treegrid element with its header, body, footer and listeners. */
  protected renderGrid(p: RenderPlan): TemplateResult {
    const { rows, leaves, widths, pinTop, pinBottom } = p;
    const template = leaves.map((l) => `${widths.get(l.id) ?? 0}px`).join(' ');
    return html`<div
      class="grid"
      part="grid"
      role="treegrid"
      aria-label=${this.a11y.gridLabel()}
      aria-roledescription=${this.intl.resolve('roleDescription') ?? nothing}
      aria-description=${this.a11y.describedBy() ?? nothing}
      aria-multiselectable=${this.a11y.multiselectable() ?? nothing}
      aria-rowcount=${this.a11y.rowCountAttr(rows.length + (this.filterRow ? 1 : 0) + pinTop.length + pinBottom.length, 1)}
      aria-colcount=${leaves.length}
      style=${cssomStyle({
        '--_cols': template,
        'inline-size': `${p.total}px`,
      })}
      @click=${this.onGridClick}
      @mousedown=${this.onGridDown}
      @mouseover=${this.onGridOver}
      @mouseup=${() => this.selection.onCellUp()}
      @dblclick=${this.onGridDbl}
      @focusout=${(e: FocusEvent) => this.onGridFocusOut(e)}
      @pointerover=${(e: PointerEvent) => this.rowx.onOver(e)}
      @pointerout=${(e: PointerEvent) => this.rowx.onOut(e)}
      @pointerdown=${(e: PointerEvent) => this.onGridPointerDown(e)}
      @pointermove=${(e: PointerEvent) => this.dnd.onPointerMove(e)}
      @pointerup=${(e: PointerEvent) => this.onGridPointerUp(e)}
      @pointercancel=${() => this.onGridPointerCancel()}
      @dragover=${(e: DragEvent) => this.dnd.onDragOver(e)}
      @drop=${(e: DragEvent) => void this.dnd.onDrop(e)}
      @dragstart=${(e: DragEvent) => this.dnd.onDragStart(e)}
      @dragend=${(e: DragEvent) => this.dnd.onDragEnd(e)}
      @keydown=${this.onGridKey}
      @contextmenu=${this.menu.onContextMenu}
      @focusin=${this.onGridFocus}
    >
      ${this.renderHeader(leaves, widths)}
      ${this.renderSummary('top', leaves, widths)} ${this.renderSticky(p)}
      ${this.renderPinned(p, 'top')} ${this.renderBody(p)}
      ${this.server.renderStatus()} ${this.renderEmptyState(p)}
      ${this.renderPinned(p, 'bottom')}
      ${this.renderFooter(leaves, widths, rows)}
    </div>`;
  }

  /** Focus leaving the grid: edits, drag, row hover and scale state. */
  protected onGridFocusOut(e: FocusEvent): void {
    this.editUi.onFocusOut(e);
    if (!e.relatedTarget) this.dnd.onBlur();
    this.rowx.onFocusOut();
    this.scale.onFocusOut(e);
  }

  /** Pointer down: opens the long-press menu and starts a drag. */
  protected onGridPointerDown(e: PointerEvent): void {
    this.menu.onPointerDown(e);
    this.dnd.onPointerDown(e);
  }

  /** Pointer up: cancels the long-press menu and ends a drag. */
  protected onGridPointerUp(e: PointerEvent): void {
    this.menu.cancelPress();
    this.dnd.onPointerUp(e);
  }

  /** Pointer cancel: cancels the long-press menu and the drag. */
  protected onGridPointerCancel(): void {
    this.menu.cancelPress();
    this.dnd.onPointerCancel();
  }

  /** Renders the sticky ancestor rows block. */
  protected renderSticky(p: RenderPlan): TemplateResult | typeof nothing {
    if (!p.sticky.length) return nothing;
    return html`<div class="sticky-block" role="presentation">
      ${p.sticky.map((r, i) =>
        this.renderRow(r, p.leaves, p.widths, p.rowBase + i, 'sticky', i),
      )}
    </div>`;
  }

  /** Renders the rows pinned to the top or bottom of the grid. */
  protected renderPinned(
    p: RenderPlan,
    side: 'top' | 'bottom',
  ): TemplateResult | typeof nothing {
    const list = side === 'top' ? p.pinTop : p.pinBottom;
    if (!list.length) return nothing;
    const base =
      side === 'top' ? p.rowBase : p.rowBase + p.pinTop.length + p.rows.length;
    return html`<div
      class="rg pinned pinned-${side}"
      role="rowgroup"
      aria-label=${this.getMessage('pinnedRows')}
      data-region=${side}
    >
      ${list.map((r, i) =>
        this.renderRow(r, p.leaves, p.widths, base + i, side),
      )}
    </div>`;
  }

  /** Renders the virtualized body rows between two spacers. */
  protected renderBody(p: RenderPlan): TemplateResult {
    const { heights, first, last } = p;
    return html`<div class="rg" role="rowgroup" part="body">
      <div
        role="presentation"
        data-top
        style=${cssomStyle({ 'block-size': `${heights.offset(first)}px` })}
      ></div>
      ${repeat(
        p.shown,
        (r) => r.key,
        (r, i) =>
          this.renderRow(
            r,
            p.leaves,
            p.widths,
            first + i + p.rowBase + p.pinTop.length,
            r.key.startsWith('ctx:') ? 'context' : undefined,
          ),
      )}
      <div
        role="presentation"
        style=${cssomStyle({
          'block-size': `${Math.max(0, heights.total - heights.offset(last))}px`,
        })}
      ></div>
    </div>`;
  }

  /** Renders the empty state when there are no rows and nothing is loading. */
  protected renderEmptyState(p: RenderPlan): TemplateResult | typeof nothing {
    if (
      p.rows.length !== 0 ||
      this.server.loading ||
      this.server.loadError !== undefined
    )
      return nothing;
    if (this.query.filterActive()) return this.queryUi.renderEmpty();
    return html`<div class="empty" part="empty" role="row">
      <div role="gridcell">
        ${
          this.emptyTemplate
            ? this.intl.runTemplate(
                'empty',
                undefined,
                [p.rows.length],
                () => this.emptyTemplate!(this.intl.templateContext()),
                this.getMessage('noRows'),
              )
            : html`<slot name="empty"
                >${this.emptyText !== 'No data' ? this.emptyText : this.getMessage('noRows')}</slot
              >`
        }
      </div>
    </div>`;
  }
}
