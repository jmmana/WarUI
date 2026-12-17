/**
 * Aggregation, summaries and row features of war-tree-grid (A08): parent
 * rollups, footer and summary rows, pinned rows, path numbering, conditional
 * styling, row templates, detail panels, tooltips and server aggregates.
 */
import { type PropertyDeclarations, html, nothing } from 'lit';
import { NAMES, absent } from './tree-rows-support.js';
import { nodeState, treeRead } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';
import { TreeRowsDetail } from './tree-rows-detail.js';

/** Everything the grid draws beyond plain cells. */
export class TreeRows extends TreeRowsDetail {
  static properties: PropertyDeclarations = {
    aggregateOnFiltered: { attribute: 'aggregate-on-filtered', type: Boolean },
    aggregateLabelMode: { attribute: 'aggregate-label-mode' },
    aggregateSource: { attribute: 'aggregate-source' },
    aggregateTolerance: { attribute: 'aggregate-tolerance', type: Number },
    aggregateTooltip: { attribute: false },
    footerLabel: { attribute: 'footer-label' },
    summaryRows: { attribute: false },
    summaryPosition: { attribute: 'summary-position' },
    pinnedTopRows: { attribute: false },
    pinnedBottomRows: { attribute: false },
    pinnedRowsInTotals: { attribute: 'pinned-rows-in-totals', type: Boolean },
    rowNumbers: { attribute: false },
    rowClassRules: { attribute: false },
    rowStyle: { attribute: false },
    rowDescription: { attribute: false },
    levelClasses: { attribute: false },
    rowTemplate: { attribute: false },
    rowTemplateSelector: { attribute: false },
    templateContext: { attribute: false },
    detailPanel: { attribute: false },
    spanRespectsPinning: { attribute: 'span-respects-pinning', type: Boolean },
    fullWidthParentRows: { attribute: false },
    fullWidthTemplate: { attribute: false },
    rowTooltip: { attribute: false },
    tooltipShowDelay: { attribute: 'tooltip-show-delay', type: Number },
    tooltipOnOverflowOnly: {
      attribute: 'tooltip-on-overflow-only',
      type: Boolean,
    },
  };

  // ---------------------------------------------------------------- tooltips

  private cellInfo(
    e: Event,
  ): { cell: HTMLElement; id: string; field: string } | undefined {
    const cell = (e.target as HTMLElement).closest?.<HTMLElement>(
      '.cell[data-field]',
    );
    const row = cell?.closest<HTMLElement>('.row[data-key]');
    if (!cell || !row) return undefined;
    return { cell, id: row.dataset['key']!, field: cell.dataset['field']! };
  }

  private tipContent(id: string, field: string, cell: HTMLElement): unknown {
    const node = this.pinnedNode(id);
    const def = this.defOf(field);
    if (!node || !def) return undefined;
    const t = this.g.aggregateTooltip;
    const agg = this.aggregateOf(node, def);
    if (agg && t?.enabled) {
      const info = this.getAggregateInfo(id, field)!;
      return html`<ul class="tip-list">
        <li>${NAMES[info.fn]?.[0] ?? info.fn}</li>
        <li>Count: ${info.count}</li>
        <li>Nulls skipped: ${info.nulls}</li>
        ${info.top.map((i) => html`<li>${i.id}: ${String(i.value)}</li>`)}
        ${t.showFormula ? html`<li>Formula: ${info.formula}</li>` : nothing}
        ${info.explain ? html`<li>${info.explain}</li>` : nothing}
      </ul>`;
    }
    const row = nodeState(node).row;
    const d = def as TreeColumnDef & {
      tooltip?: (row: unknown) => string | undefined;
      tooltipField?: string;
    };
    let text: string | undefined;
    if (d.tooltip) text = d.tooltip(row);
    else if (d.tooltipField) {
      const v = treeRead(row, d.tooltipField);
      text = absent(v) ? undefined : String(v);
    } else text = this.g.rowTooltip?.(row);
    if (text === undefined) return undefined;
    if (
      this.g.tooltipOnOverflowOnly &&
      cell.scrollWidth <= cell.clientWidth &&
      !(
        cell.querySelector<HTMLElement>('.label') &&
        cell.querySelector<HTMLElement>('.label')!.scrollWidth >
          cell.querySelector<HTMLElement>('.label')!.clientWidth
      )
    )
      return undefined;
    return text;
  }

  private showTip(e: Event): void {
    const info = this.cellInfo(e);
    if (!info) return;
    if (this.tooltip?.cell === info.cell) return;
    clearTimeout(this.tipTimer);
    const content = this.tipContent(info.id, info.field, info.cell);
    if (content === undefined) {
      this.hideTip();
      return;
    }
    const open = () => {
      this.tooltip = { ...info, content };
      this.grid.requestUpdate();
    };
    const delay = this.g.tooltipShowDelay ?? 500;
    if (delay <= 0) open();
    else this.tipTimer = setTimeout(open, delay);
  }

  hideTip(): void {
    clearTimeout(this.tipTimer);
    if (this.tooltip) {
      this.tooltip = undefined;
      this.grid.requestUpdate();
    }
  }

  onOver(e: Event): void {
    this.showTip(e);
  }

  onOut(e: PointerEvent): void {
    const to = e.relatedTarget as HTMLElement | null;
    if (to?.closest?.('.tip')) return;
    if (to && this.tooltip?.cell.contains(to)) return;
    this.hideTip();
  }

  onFocusIn(e: Event): void {
    this.showTip(e);
  }

  onFocusOut(): void {
    this.hideTip();
  }

  onKeydown(e: KeyboardEvent): boolean {
    if (e.key === 'Escape' && (this.tooltip || this.tipTimer)) {
      const was = !!this.tooltip;
      this.hideTip();
      return was;
    }
    if (e.key === 'End' && e.ctrlKey && this.g.showFooter) {
      const foot =
        this.grid.shadowRoot?.querySelector<HTMLElement>('[data-totals]');
      const rows = this.grid.getRows();
      const last = rows[rows.length - 1]?.key;
      const at = (e.target as HTMLElement).closest<HTMLElement>(
        '.row[data-key]',
      )?.dataset['key'];
      if (foot && at !== undefined && at === last) {
        e.preventDefault();
        e.stopPropagation();
        foot.focus();
        return true;
      }
    }
    return false;
  }

  renderTip(): unknown {
    const t = this.tooltip;
    if (!t) return nothing;
    return html`<div
      class="tip"
      role="tooltip"
      id="war-tree-tip"
      part="tooltip"
    >
      ${t.content}
    </div>`;
  }

  tipFor(id: string, field: string): string | undefined {
    return this.tooltip &&
      this.tooltip.id === id &&
      this.tooltip.field === field
      ? 'war-tree-tip'
      : undefined;
  }

  renderLive(): unknown {
    return this.announcement
      ? html`<div class="sr-only" role="status" aria-live="polite">
          ${this.announcement}
        </div>`
      : nothing;
  }

  afterUpdate(): void {
    this.measureDetails();
    const rev = this.grid.model.rev;
    if (rev !== this.lastRev) {
      const first = this.lastRev === -1;
      this.lastRev = rev;
      if (!first) {
        this.fire('aggregates-changed', { rev });
        (
          this.g as unknown as { onAggregatesChanged?: (d: unknown) => void }
        ).onAggregatesChanged?.({ rev });
        this.announcement = 'Totals updated';
      }
    }
  }
}

export type { TreeAggregateName, TreeAggregateContext, TreeAggregateFn, TreeAggregateResult, TreeSummaryRow, TreeRowNumbersOptions, TreeCellRuleContext, TreeRowRuleContext, TreeRowTemplateContext, TreeDetailPanelOptions, TreeAggregateTooltipOptions, TreeAggregateInfo, TreeRowsProps } from './tree-rows-types.js';

export { registerTreeAggregate } from './tree-rows-support.js';
